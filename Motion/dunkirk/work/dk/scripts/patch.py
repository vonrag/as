#!/usr/bin/env python3
"""Починка битых кадров без перекодирования всего ролика.

    python3 scripts/patch.py VIDEO.mp4 OUT.mp4 [N N …] [--scale=0.5] [--crf=26] [--comp=Vietnam] [--concurrency=2]
                                                          [--jpeg-quality=95]

Кадры N берутся из аргументов, а если их нет — из scripts/glitch.py (--list). Для каждого битого кадра находится его GOP
(ключевые кадры x264 стоят каждые 250 кадров, это IDR), GOP перерендеривается Remotion с теми же параметрами (--scale,
--crf должны совпадать с исходным рендером!), проверяется детектором и подставляется в видеопоток на уровне байтов H.264
(остальные GOP остаются побитово теми же). Звук берётся из исходного файла как есть.
Если после починки детектор находит новые битые кадры — процесс повторяется (до 3 кругов).
"""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import glitch  # noqa: E402

FPS = 30
FLAGS = '{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'


def sh(cmd, **kw):
    r = subprocess.run(cmd, **kw)
    if r.returncode != 0:
        raise SystemExit(f'ошибка: {" ".join(map(str, cmd))[:200]}')
    return r


def keyframes(video):
    """Индексы кадров-ключей (по pts) и общее число кадров."""
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time,flags',
                          '-of', 'csv=p=0', video], capture_output=True, text=True, check=True).stdout.split('\n')
    keys, total = [], 0
    for ln in out:
        if not ln.strip():
            continue
        total += 1
        t, fl = ln.split(',')[:2]
        if 'K' in fl:
            keys.append(round(float(t) * FPS))
    return sorted(keys), total


def render_span(video_args, k1, k2, dst):
    cmd = ['npx', 'remotion', 'render', video_args['comp'], dst, f'--frames={k1}-{k2 - 1}', f'--scale={video_args["scale"]}',
           f'--crf={video_args["crf"]}', f'--concurrency={video_args["concurrency"]}', '--muted',
           f'--chromium-flags={FLAGS}']
    if video_args.get('jpeg_quality'):
        cmd.append(f'--jpeg-quality={video_args["jpeg_quality"]}')
    sh(cmd, cwd=PROJ, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def patch_once(video, out, bad, va):
    keys, total = keyframes(video)
    spans = []
    for n in sorted(bad):
        k1 = max(k for k in keys if k <= n)
        k2 = min([k for k in keys if k > n] + [total])
        if spans and spans[-1][1] >= k2:
            continue
        spans.append((k1, k2))
    print('GOP для перерендера:', ', '.join(f'{a}–{b - 1}' for a, b in spans), flush=True)
    tmp = tempfile.mkdtemp(prefix='patch_', dir=os.path.join(PROJ, 'out'))
    try:
        # 1) режем исходное видео по границам GOP на отдельные mp4 (копирование потока, без перекодирования)
        bounds = sorted({0, total} | {k for sp in spans for k in sp})
        cuts = [str(k) for k in bounds if 0 < k < total]
        segpat = os.path.join(tmp, 'seg_%03d.mp4')
        sh(['ffmpeg', '-v', 'error', '-y', '-i', video, '-map', '0:v', '-c', 'copy', '-avoid_negative_ts', 'disabled',
            '-f', 'segment', '-segment_frames', ','.join(cuts), '-reset_timestamps', '1', '-segment_format', 'mp4', segpat])
        seg = {b: os.path.join(tmp, f'seg_{i:03d}.mp4') for i, b in enumerate(bounds[:-1])}
        # масштаб времени у кусков и заплаток должен совпадать, иначе concat сбивает метки времени
        tb = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=time_base',
                             '-of', 'csv=p=0', seg[0]], capture_output=True, text=True, check=True).stdout.strip()
        timescale = tb.split('/')[1].strip(', \n')
        # 2) заплатки
        patch = {}
        for k1, k2 in spans:
            pdst = os.path.join(tmp, f'patch_{k1}_{k2}.mp4')
            for attempt in range(3):
                print(f'  рендер {k1}–{k2 - 1} (попытка {attempt + 1})…', flush=True)
                render_span(va, k1, k2, pdst)
                dup, blips = glitch.analyze(glitch.read_frames(pdst))
                want = {n - k1 for n in bad}   # отрезок хорош, если нет полос и названные кадры больше не в списке
                if not dup and not (want & {i for i, *_ in blips}):
                    break
                print('  в заплатке снова брак:', [i + k1 for i, *_ in dup + blips], flush=True)
            ptb = pdst[:-4] + '_tb.mp4'
            sh(['ffmpeg', '-v', 'error', '-y', '-i', pdst, '-map', '0:v', '-c', 'copy', '-avoid_negative_ts', 'disabled',
                '-video_track_timescale', timescale, ptb])
            patch[k1] = (ptb, k2 - k1)
        # 3) склейка: целые файлы с явными длительностями
        lines = ['ffconcat version 1.0']
        for i, b in enumerate(bounds[:-1]):
            nxt = bounds[i + 1]
            path = patch[b][0] if b in patch else seg[b]
            lines += [f"file '{path}'", f'duration {(nxt - b) / FPS:.6f}']
        lst = os.path.join(tmp, 'list.txt')
        open(lst, 'w').write('\n'.join(lines) + '\n')
        joined = os.path.join(tmp, 'joined.mp4')
        sh(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-avoid_negative_ts',
            'disabled', joined])
        # 4) звук — из исходного файла как есть
        sh(['ffmpeg', '-v', 'error', '-y', '-i', joined, '-i', video, '-map', '0:v', '-map', '1:a?', '-c', 'copy',
            '-avoid_negative_ts', 'disabled', '-movflags', '+faststart', out])
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opts = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
    video, out = args[0], args[1]
    va = {'comp': opts.get('comp', 'Vietnam'), 'scale': opts.get('scale', '1'), 'crf': opts.get('crf', '20'),
          'concurrency': opts.get('concurrency', '2'), 'jpeg_quality': opts.get('jpeg-quality')}
    bad = [int(x) for x in args[2:]]
    cur = video
    rounds = int(opts.get('rounds', '3'))   # --rounds=1: починить только названные кадры, без повторного поиска (ложные срабатывания детектора)
    for rnd in range(rounds):
        if not bad:
            dup, blips = glitch.analyze(glitch.read_frames(cur))
            bad = sorted({i for i, *_ in dup} | {i for i, *_ in blips})
        if not bad:
            break
        print(f'круг {rnd + 1}: битые кадры {bad}', flush=True)
        nxt = f'{out}.tmp{rnd}.mp4'
        patch_once(cur, nxt, bad, va)
        if cur != video:
            os.remove(cur)
        cur, bad = nxt, []
    else:
        print('круги закончились — проверьте glitch.py и посмотрите кадры вручную')
    if cur == video:
        print('битых кадров нет, файл не менялся')
        return
    shutil.move(cur, out)
    print('готово:', out)


if __name__ == '__main__':
    main()
