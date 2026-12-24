"""Русла Угры и Вори: путь по дну долины на рельефе z11 (открытые тайлы AWS Terrarium), через известные точки.
usage: python3 scripts/prep/ugra.py  → src/rivers.json"""
import heapq, json, math, os, sys
import numpy as np
from PIL import Image
D = os.environ.get('EFDATA', '/tmp/claude-0/s/165051780729/scratchpad/efdata') + '/z11'
Z = 11
def t(lon, lat): n = 2**Z; return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
fs = [tuple(map(int, f[2:-4].split('_'))) for f in os.listdir(D) if f.startswith('t_')]
X0, X1, Y0, Y1 = min(f[0] for f in fs), max(f[0] for f in fs), min(f[1] for f in fs), max(f[1] for f in fs)
M = np.zeros(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256), np.float32)
for x, y in fs:
    a = np.array(Image.open(f'{D}/t_{x}_{y}.png').convert('RGB'), np.float32)
    M[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
K = 2; H = M[:M.shape[0] // K * K, :M.shape[1] // K * K].reshape(M.shape[0] // K, K, M.shape[1] // K, K).min(axis=(1, 3))
from numpy.lib.stride_tricks import sliding_window_view as sw
def loc(a, r):   # высота над минимумом окрестности — «насколько выше дна долины»
    p = np.pad(a, r, mode='edge'); m = sw(p, (2 * r + 1, 1))[..., 0].min(-1); return a - sw(np.pad(m[r:-r] if m.shape[0] > a.shape[0] else m, ((0, 0), (0, 0))), (1, 2 * r + 1))[:, :, 0].min(-1)
def px(lon, lat): x, y = t(lon, lat); return int((x - X0) * 256 / K), int((y - Y0) * 256 / K)
def ll(x, y): n = 2**Z; X = X0 + (x + .5) * K / 256; Y = Y0 + (y + .5) * K / 256; return X / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y / n))))
R_ = loc(H, 14)
C = 1 + 2.2 * np.clip(R_, 0, 40) ** 1.25
def path(a, b):
    (ax, ay), (bx, by) = a, b; d = {(ax, ay): 0.0}; pr = {}; q = [(0.0, ax, ay)]
    while q:
        c, x, y = heapq.heappop(q)
        if (x, y) == (bx, by): break
        if c > d[(x, y)]: continue
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                if not (dx or dy): continue
                u, v = x + dx, y + dy
                if 0 <= u < H.shape[1] and 0 <= v < H.shape[0]:
                    w = c + C[v, u] * (1.414 if dx and dy else 1)
                    if w < d.get((u, v), 1e18): d[(u, v)] = w; pr[(u, v)] = (x, y); heapq.heappush(q, (w, u, v))
    o = [(bx, by)]
    while o[-1] != (ax, ay): o.append(pr[o[-1]])
    return o[::-1]
def low(lon, lat, r=10):   # ближайшая низина к точке
    x, y = px(lon, lat); s = H[y - r:y + r + 1, x - r:x + r + 1]; j, i = np.unravel_index(s.argmin(), s.shape); return x - r + i, y - r + j
def river(pts, r=10):
    P = [low(*p, r) for p in pts]; o = []
    for a, b in zip(P, P[1:]): o += path(a, b)[(1 if o else 0):]
    Q = [ll(*p) for p in o]
    for _ in range(3): Q = [Q[0]] + [tuple((Q[i - 1][k] + 2 * Q[i][k] + Q[i + 1][k]) / 4 for k in (0, 1)) for i in range(1, len(Q) - 1)] + [Q[-1]]
    return [[round(a, 4), round(b, 4)] for a, b in Q[::2] + [Q[-1]]]
if __name__ == '__main__':
    ug = river([(33.93, 54.80), (34.33, 54.79), (34.593, 54.95), (34.636, 55.035), (34.727, 55.092), (34.806, 55.047), (34.81, 54.986), (34.913, 54.943), (34.9947, 54.8971), (35.10, 54.80), (35.24, 54.745), (35.72, 54.70)])
    vo = river([(35.24, 55.27), (35.12, 55.07), (35.115, 55.045), (35.03, 54.94), (34.9947, 54.8971)])
    json.dump({'ugra': ug, 'vorya': vo}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/rivers.json'), 'w')); print(len(ug), len(vo))
    # проверка: рельеф и русла на одной картинке
    from PIL import ImageDraw
    im = Image.fromarray(np.clip((H - H.min()) / (H.max() - H.min()) * 255, 0, 255).astype(np.uint8)).convert('RGB'); dr = ImageDraw.Draw(im)
    for r, c in ((ug, (90, 170, 255)), (vo, (120, 255, 200))): dr.line([px(*p) for p in r], fill=c, width=3)
    for n, lo, la in (('Vyazma', 34.29, 55.21), ('Slobodka', 34.846, 54.859), ('KlimovZ', 34.915, 54.834), ('Zakharovo', 35.115, 54.9525), ('Zamytskoe', 34.98, 54.981), ('Yukhnov', 35.2336, 54.7436), ('Dashkovka', 34.406, 55.1025), ('Znamenka?', 34.5747, 54.95)):
        x, y = px(lo, la); dr.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(255, 90, 60)); dr.text((x + 6, y - 6), n, fill=(255, 230, 90))
    im.save('/tmp/claude-0/s/165051780729/scratchpad/ugra.jpg')
