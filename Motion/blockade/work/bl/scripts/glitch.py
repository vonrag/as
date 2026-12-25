#!/usr/bin/env python3
"""Поиск битых кадров в отрендеренном видео (запуск после КАЖДОГО рендера).

Два типа сбоя Chromium при скриншотах (особенно под нагрузкой на CPU):
  1) «двойные полосы» — кадр склеен из повторяющихся горизонтальных полос (верх ≈ низ со сдвигом ~половина высоты);
  2) «выпавший тайл» — на один кадр пропадает прямоугольник (карточка, подпись), соседние кадры в порядке.

Использование:
    python3 scripts/glitch.py out/video.mp4            # весь ролик
    python3 scripts/glitch.py out/video.mp4 --list     # только номера кадров (для patch.py)
    python3 scripts/glitch.py out/video.mp4 --min-blocks=3   # чувствительнее (больше ложных срабатываний на счётчиках)

Печатает подозрительные кадры (номер, время). Честные одно-кадровые вспышки (анимации) тоже могут попасться:
каждого кандидата стоит посмотреть (ffmpeg -i video -vf "select=eq(n\\,N)" -vsync 0 -frames:v 1 f.png).
Починка: scripts/patch.py (перерендерит только нужный GOP и подклеит без перекодирования остального).
Профилактика: --chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}',
рендер только с --concurrency=1 (для скорости несколько отдельных процессов, см. render.sh).
"""
import multiprocessing
import subprocess
import sys

import numpy as np

W, H = 240, 135  # анализ в 1/8 разрешения (16:9), серый
BS = 15          # блок 15×15 → сетка 16×9
GW, GH = W // BS, H // BS


def read_frames(path):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    out = []
    while True:
        buf = p.stdout.read(W * H)
        if len(buf) < W * H:
            break
        out.append(np.frombuffer(buf, dtype=np.uint8).reshape(H, W).copy())
    p.wait()
    return np.stack(out)


def block_mean(a):
    return a.reshape(GH, BS, GW, BS).mean(axis=(1, 3))


def _part(a):
    fr, i0, mb = a
    d, b = analyze_one(fr, mb)
    return [(i + i0, *r) for i, *r in d], [(i + i0, *r) for i, *r in b]


def analyze(fr, min_blocks=6, procs=4):
    """То же, что analyze_one, но кусками в нескольких процессах: 10 минут видео проверяются меньше чем за минуту."""
    n = len(fr)
    if n < 1200:
        return analyze_one(fr, min_blocks)
    st = (n + procs - 1) // procs
    cuts = [(max(0, k * st - 1), min(n, (k + 1) * st + 1)) for k in range(procs)]
    with multiprocessing.Pool(procs) as p:
        res = p.map(_part, [(fr[a:b], a, min_blocks) for a, b in cuts])
    dup = sorted({r[0]: r for d, _ in res for r in d}.values())
    blips = sorted({r[0]: r for _, b in res for r in b}.values())
    return dup, blips


def analyze_one(fr, min_blocks=6):
    """Возвращает (dup, blips): списки (кадр, …) для двух типов брака."""
    n = len(fr)
    # 1) самоподобие по вертикали: min_k |f[k:] - f[:H-k]| сильно ниже медианы по k
    dup = []
    for i in range(n):
        f = fr[i].astype(np.float32)
        ds = np.array([np.abs(f[k:, ::2] - f[:H - k, ::2]).mean() for k in range(45, 91)])
        base = float(np.median(ds))
        dmin = float(ds.min())
        if base > 3 and dmin / base < 0.35:
            dup.append((i, dmin, base))
    # 2) одно-кадровая «вспышка» в блоке 15×15 (на анализе): кадр далёк от обоих соседей, а соседи близки друг к другу
    blips = []
    for i in range(1, n - 1):
        a, b, c = (fr[i].astype(np.int16), fr[i - 1].astype(np.int16), fr[i + 1].astype(np.int16))
        d1 = block_mean(np.abs(a - b).astype(np.float32))
        d2 = block_mean(np.abs(a - c).astype(np.float32))
        d3 = block_mean(np.abs(b - c).astype(np.float32))
        m = np.minimum(d1, d2)
        hit = (m > 6) & (d3 < 0.35 * m)
        if hit.sum() >= min_blocks:
            blips.append((i, int(hit.sum()), float(m[hit].max())))
    return dup, blips


def main():
    path = sys.argv[1]
    only_list = '--list' in sys.argv
    min_blocks = 6  # честные счётчики/титры дают 1–5 блоков; брак (карточка, плашка) — десятки
    for a in sys.argv:
        if a.startswith('--min-blocks='):
            min_blocks = int(a.split('=')[1])
    fr = read_frames(path)
    n = len(fr)
    log = (lambda *a: None) if only_list else print
    log(f'кадров: {n} ({n / 30:.1f} с)')
    dup, blips = analyze(fr, min_blocks)
    log(f'\n[1] двойные полосы: {len(dup)}')
    for i, dmin, base in dup:
        log(f'  кадр {i}  t={i / 30:.2f} c  dmin={dmin:.2f} base={base:.2f}')
    log(f'\n[2] одно-кадровые вспышки по блокам, не меньше {min_blocks} блоков (кандидаты): {len(blips)}')
    for i, cnt, mx in blips:
        log(f'  кадр {i}  t={i / 30:.2f} c  блоков={cnt}  макс.скачок={mx:.1f}')
    bad = sorted({i for i, *_ in dup} | {i for i, *_ in blips})
    if only_list:
        print(' '.join(map(str, bad)))
    else:
        print('\nкадры для просмотра:', ' '.join(map(str, bad)) if bad else '— нет')


if __name__ == '__main__':
    main()
