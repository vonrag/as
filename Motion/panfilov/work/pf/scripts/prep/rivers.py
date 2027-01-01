"""Руза, Лама, Истра — по рельефу z11 через известные точки; остальные реки — из «Дороги на Москву».
usage: VZDATA=… python3 -I scripts/prep/rivers.py → src/rivers.json"""
import heapq, json, math, os
import numpy as np
from PIL import Image, ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
D = os.environ.get('VZDATA', '/tmp/claude-0/s/165051780729/scratchpad/vzdata'); HERE = os.path.dirname(os.path.abspath(__file__)); MO = os.path.join(HERE, '../../../../../')
src = open(MO + 'podolsk/work/pk/scripts/prep/rivers.py', encoding='utf-8').read()
i, j = src.index('class Relief'), src.index("if __name__")
exec(src[i:j])
A = Relief(11, 35.42, 37.4, 55.6, 56.6, 2, 12)
JOBS = dict(
    ruza=[(35.62, 56.0), (35.72, 55.93), (35.87, 55.86), (36.0, 55.80), (36.12, 55.74), (36.2, 55.695), (36.29, 55.665)],
    lama=[(35.83, 55.95), (35.87, 56.04), (35.83, 56.135), (35.93, 56.25), (36.03, 56.36), (36.12, 56.5)],
    istra=[(36.72, 56.12), (36.80, 56.05), (36.85, 55.97), (36.86, 55.915), (36.97, 55.84), (37.07, 55.78), (37.12, 55.735)])
def erase(P):
    o, at = [], {}
    for q in P:                                             # убираем заходы в тупик: вернулись в ту же точку — петлю вырезаем
        if q in at:
            for z in o[at[q] + 1:]: at.pop(z, None)
            o = o[:at[q] + 1]
        else: at[q] = len(o); o.append(q)
    return o
def job(k):
    P = [A.low(*p, 6) for p in JOBS[k]]; o = []
    for a, b in zip(P, P[1:]): o += A.path(a, b)[(1 if o else 0):]
    Q = [A.ll(*p) for p in erase(o)]
    for _ in range(3): Q = [Q[0]] + [tuple((Q[i - 1][j] + 2 * Q[i][j] + Q[i + 1][j]) / 4 for j in (0, 1)) for i in range(1, len(Q) - 1)] + [Q[-1]]
    return k, [[round(a, 5), round(b, 5)] for a, b in Q[::2] + [Q[-1]]]
from multiprocessing import Pool
with Pool(3) as pool: R = dict(pool.map(job, list(JOBS), chunksize=1))
r = json.load(open(MO + 'doroga/work/dg/src/rivers.json')); R.update({k: r[k] for k in ('moskva', 'moskvaw', 'moskvae', 'yauza', 'protva', 'nara', 'pakhra', 'oka', 'canal')})
json.dump(R, open(os.path.join(HERE, '../../src/rivers.json'), 'w')); print({k: len(v) for k, v in R.items()})
H = A.H; lo, hi = np.percentile(H, 1), np.percentile(H, 99); im = Image.fromarray((np.clip((H - lo) / (hi - lo), 0, 1) * 235).astype(np.uint8)).convert('RGB'); d = ImageDraw.Draw(im)
for r in R.values(): d.line([A.px(*p) for p in r], fill=(90, 170, 255), width=3)
for n, a, b in (('Bol', 35.7192, 55.7608), ('Lvo', 35.7277, 56.1029), ('Vol', 35.958, 56.035), ('Dub', 36.025, 55.985), ('Chism', 36.2166, 56.0217), ('Kryuk', 37.173, 55.982), ('Istra', 36.86, 55.915), ('Yarop', 35.83, 56.135), ('Ostash', 35.87, 55.86)):
    x, y = A.px(a, b); d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(255, 90, 60)); d.text((x + 8, y - 8), n, fill=(255, 220, 60))
im.save('/tmp/claude-0/s/165051780729/scratchpad/pfriv.jpg'); print(im.size)
