"""Русла рек Ильинского рубежа и Варшавского шоссе: путь по дну долины на рельефе z11/z12 (открытые тайлы AWS Terrarium) через известные точки.
usage: VZDATA=… python3 -I scripts/prep/rivers.py  → src/rivers.json"""
import heapq, json, math, os
import numpy as np
from PIL import Image, ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
D = os.environ.get('VZDATA', '/tmp/claude-0/s/165051780729/scratchpad/vzdata'); HERE = os.path.dirname(os.path.abspath(__file__))
class Relief:
    def __init__(s, Z, lo0, lo1, la0, la1, K, r):
        s.Z, s.K, n = Z, K, 2**Z; s.X0, X1 = int(s.t(lo0, la0)[0]), int(s.t(lo1, la0)[0]); s.Y0, Y1 = int(s.t(lo0, la1)[1]), int(s.t(lo0, la0)[1])
        M = np.zeros(((Y1 - s.Y0 + 1) * 256, (X1 - s.X0 + 1) * 256), np.float32)
        for x in range(s.X0, X1 + 1):
            for y in range(s.Y0, Y1 + 1):
                a = np.array(Image.open(f'{D}/z{Z}/t_{x}_{y}.png').convert('RGB'), np.float32); M[(y - s.Y0) * 256:(y - s.Y0 + 1) * 256, (x - s.X0) * 256:(x - s.X0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        s.H = M[:M.shape[0] // K * K, :M.shape[1] // K * K].reshape(M.shape[0] // K, K, M.shape[1] // K, K).min(axis=(1, 3))
        p = np.pad(s.H, ((r, r), (0, 0)), mode='edge'); v = sw(p, 2 * r + 1, axis=0).min(-1); p = np.pad(v, ((0, 0), (r, r)), mode='edge'); v = sw(p, 2 * r + 1, axis=1).min(-1)
        s.C = 1 + 2.2 * np.clip(s.H - v, 0, 40) ** 1.25
    def t(s, lon, lat): n = 2**s.Z; return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    def px(s, lon, lat): x, y = s.t(lon, lat); return int((x - s.X0) * 256 / s.K), int((y - s.Y0) * 256 / s.K)
    def ll(s, x, y): n = 2**s.Z; X = s.X0 + (x + .5) * s.K / 256; Y = s.Y0 + (y + .5) * s.K / 256; return X / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y / n))))
    def low(s, lon, lat, r): x, y = s.px(lon, lat); q = s.H[y - r:y + r + 1, x - r:x + r + 1]; j, i = np.unravel_index(q.argmin(), q.shape); return x - r + i, y - r + j
    def path(s, a, b):
        d = {a: 0.0}; pr = {}; q = [(0.0, *a)]; h, w_ = s.H.shape
        while q:
            c, x, y = heapq.heappop(q)
            if (x, y) == b: break
            if c > d[(x, y)]: continue
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    u, v = x + dx, y + dy
                    if (dx or dy) and 0 <= u < w_ and 0 <= v < h:
                        w = c + s.C[v, u] * (1.414 if dx and dy else 1)
                        if w < d.get((u, v), 1e18): d[(u, v)] = w; pr[(u, v)] = (x, y); heapq.heappush(q, (w, u, v))
        o = [b]
        while o[-1] != a: o.append(pr[o[-1]])
        return o[::-1]
    def river(s, pts, r=8):
        P = [s.low(*p, r) for p in pts]; o = []
        for a, b in zip(P, P[1:]): o += s.path(a, b)[(1 if o else 0):]
        Q = [s.ll(*p) for p in o]
        for _ in range(3): Q = [Q[0]] + [tuple((Q[i - 1][k] + 2 * Q[i][k] + Q[i + 1][k]) / 4 for k in (0, 1)) for i in range(1, len(Q) - 1)] + [Q[-1]]
        return [[round(a, 5), round(b, 5)] for a, b in Q[::2] + [Q[-1]]]
if __name__ == '__main__':
    A = Relief(11, 34.95, 37.9, 54.6, 55.82, 2, 12); B = Relief(12, 35.94, 36.55, 54.88, 55.08, 1, 14)
    up = A.river([(35.72, 55.215), (35.86, 55.15), (36.012, 55.071)]); mid = B.river([(36.012, 55.071), (36.03, 55.045), (36.1, 55.031), (36.125, 55.003), (36.1544, 54.9814), (36.165, 55.0), (36.187, 55.027), (36.176, 55.046), (36.18, 55.07)], 6)
    dn = A.river([(36.18, 55.074), (36.25, 55.112), (36.335, 55.07), (36.4, 55.037), (36.45, 55.02), (36.5, 55.045), (36.55, 55.06)])
    R = dict(luzha=up + mid + dn, vypreyka=B.river([(36.306, 54.95), (36.235, 54.936), (36.205, 54.95), (36.172, 54.966), (36.1544, 54.9814)], 6),
        protva=A.river([(36.02, 55.212), (36.2, 55.217), (36.45, 55.22), (36.6, 55.18), (36.54, 55.13), (36.57, 55.06), (36.7, 55.0), (36.85, 54.93), (37.2, 54.86)]),
        nara=A.river([(36.62, 55.45), (36.735, 55.375), (36.78, 55.29), (36.9, 55.24), (36.96, 55.16), (36.93, 55.125), (37.06, 55.11), (37.15, 55.06), (37.33, 55.01), (37.38, 54.9)]),
        ugra=A.river([(35.02, 54.88), (35.04, 54.81), (35.1, 54.775), (35.24, 54.745), (35.4, 54.772), (35.48, 54.73), (35.5, 54.665), (35.6, 54.66), (35.62, 54.75), (35.75, 54.71), (35.9, 54.695), (35.96, 54.64)]),
        izver=A.river([(35.47, 54.9), (35.55, 54.87), (35.64, 54.83), (35.7, 54.76), (35.75, 54.71)]), shanya=A.river([(35.66, 55.06), (35.73, 54.98), (35.79, 54.89), (35.9, 54.79), (35.92, 54.695)]),
        pakhra=A.river([(37.02, 55.435), (37.25, 55.435), (37.46, 55.44), (37.55, 55.43), (37.7, 55.46)]))
    json.dump(R, open(os.path.join(HERE, '../../src/rivers.json'), 'w')); print({k: len(v) for k, v in R.items()})
    for nm, Q, sc in (('a', A, 1), ('b', B, 1)):
        H = Q.H; lo, hi = np.percentile(H, 1), np.percentile(H, 99); im = Image.fromarray((np.clip((H - lo) / (hi - lo), 0, 1) * 235).astype(np.uint8)).convert('RGB'); d = ImageDraw.Draw(im)
        for r in R.values(): d.line([Q.px(*p) for p in r], fill=(90, 170, 255), width=3)
        for n, a, b in (('Ильинское', 36.1669, 54.9763), ('Лукьяново', 36.1861, 55.002), ('Б.Шубинка', 36.2176, 54.9539), ('М.Шубинка', 36.214, 54.944), ('Черкасово', 36.289, 54.988), ('Сергеевка', 36.19, 54.9785), ('Кудиново', 36.25, 54.999), ('Юхнов', 35.234, 54.744), ('Медынь', 35.867, 54.967), ('Малояр', 36.463, 55.012), ('Подольск', 37.546, 55.431)):
            x, y = Q.px(a, b); d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 90, 60))
        im.save(f'/tmp/claude-0/s/165051780729/scratchpad/riv_{nm}.jpg'); print(im.size)
