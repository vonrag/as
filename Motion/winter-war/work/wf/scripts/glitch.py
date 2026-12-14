#!/usr/bin/env python3
"""Поиск битых кадров в отрендеренном видео (запуск после КАЖДОГО рендера).

Два типа сбоя Chromium при скриншотах (особенно под нагрузкой на CPU):
  1) «двойные полосы» — кадр склеен из повторяющихся горизонтальных полос (верх ≈ низ со сдвигом ~половина высоты);
  2) «выпавший тайл» — на один кадр пропадает прямоугольник (карточка, подпись), соседние кадры в порядке.

Использование:
    python3 scripts/glitch.py out/video.mp4            # весь ролик
    python3 scripts/glitch.py out/video.mp4 > report.txt

Печатает подозрительные кадры (номер, время). Каждый подозрительный кадр нужно ПОСМОТРЕТЬ глазами
(ffmpeg -i video -vf "select=eq(n\\,N)" -vsync 0 -frames:v 1 f.png): детектор ловит и честные одно-кадровые вспышки.
Починка: перерендерить кадр (`npx remotion still Vietnam out/f.png --frame=N [--scale=0.5]`) либо весь ролик.
Профилактика: --chromium-flags='{"disable-gpu-rasterization":true}', --concurrency не выше 3, не запускать
ничего тяжёлого параллельно с рендером.
"""
import subprocess
import sys

import numpy as np

W, H = 135, 240  # анализ в 1/4 разрешения полукадра, серый


def read_frames(path):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    out = []
    while True:
        buf = p.stdout.read(W * H)
        if len(buf) < W * H:
            break
        out.append(np.frombuffer(buf, dtype=np.uint8).reshape(H, W).astype(np.float32))
    p.wait()
    return np.stack(out)


def main():
    path = sys.argv[1]
    fr = read_frames(path)
    n = len(fr)
    print(f'кадров: {n} ({n / 30:.1f} с)')

    # 1) самоподобие по вертикали: min_k |f[k:] - f[:H-k]| сильно ниже медианы по k
    dup = []
    for i, f in enumerate(fr):
        ds = np.array([np.abs(f[k:] - f[:H - k]).mean() for k in range(80, 161)])
        base = float(np.median(ds))
        dmin = float(ds.min())
        if base > 3 and dmin / base < 0.35:
            dup.append((i, dmin, base))
    print(f'\n[1] двойные полосы: {len(dup)}')
    for i, dmin, base in dup:
        print(f'  кадр {i}  t={i / 30:.2f} c  dmin={dmin:.2f} base={base:.2f}')

    # 2) одно-кадровая «вспышка»: кадр далёк от обоих соседей, а соседи близки друг к другу
    blips = []
    for i in range(1, n - 1):
        a = float(np.abs(fr[i] - fr[i - 1]).mean())
        b = float(np.abs(fr[i] - fr[i + 1]).mean())
        c = float(np.abs(fr[i - 1] - fr[i + 1]).mean())
        score = min(a, b) - c
        if score > 1.8 and c < 0.5 * min(a, b):
            blips.append((i, a, b, c, score))
    print(f'\n[2] одно-кадровые вспышки (кандидаты): {len(blips)}')
    for i, a, b, c, s in blips:
        print(f'  кадр {i}  t={i / 30:.2f} c  d(i-1)={a:.2f} d(i+1)={b:.2f} d(i-1,i+1)={c:.2f} score={s:.2f}')

    bad = sorted({i for i, *_ in dup} | {i for i, *_ in blips})
    print('\nкадры для просмотра:', ' '.join(map(str, bad)) if bad else '— нет')


if __name__ == '__main__':
    main()
