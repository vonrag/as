"""Реки вокруг Тулы: путь по дну долины на рельефе z11/z12 (открытые тайлы AWS Terrarium) через известные точки.
usage: VZDATA=… python3 -I scripts/prep/rivers.py  → src/rivers.json"""
import heapq, json, math, os
import numpy as np
from PIL import Image, ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
D = os.environ.get('VZDATA', '/tmp/claude-0/s/165051780729/scratchpad/vzdata'); HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '../../../../../podolsk/work/pk/scripts/prep/rivers.py'), encoding='utf-8').read()
i, j = src.index('class Relief'), src.index("if __name__")
exec(src[i:j])   # тот же поиск русла, что у «Курсантов»
A = Relief(11, 36.36, 38.94, 53.76, 55.09, 2, 12); B = Relief(12, 37.31, 37.94, 54.03, 54.43, 1, 14)
def a_(*P): return [A.ll(x, y) for x, y in P]          # точки по картинке рельефа z11
def b_(*P): return [B.ll(x * 1.127, y * 1.127) for x, y in P]   # точки по картинке z12
def clean(L, tol=0.0016):                               # убрать «заходы» в боковые овраги: вернулись к старой точке — петлю вырезать
    o = []
    for p in L:
        k = next((i for i in range(max(0, len(o) - 400), max(0, len(o) - 6)) if abs(o[i][0] - p[0]) < tol and abs(o[i][1] - p[1]) < tol * .58), None)
        if k is not None: del o[k + 1:]
        o.append(p)
    return o
JOBS = dict(
    upa=(A, a_((1060, 1735), (1080, 1680), (1060, 1600), (1048, 1540), (1080, 1480), (1092, 1430), (1120, 1385), (1122, 1335), (1112, 1290), (1085, 1277), (1060, 1248), (1000, 1222), (940, 1220), (900, 1168), (830, 1132), (762, 1101), (710, 1125), (655, 1197), (602, 1238), (660, 1310), (680, 1392), (750, 1478), (700, 1540), (610, 1556), (460, 1535), (380, 1548), (300, 1515), (215, 1532), (180, 1560), (90, 1480))),
    tulitsa=(B, b_((1400, 810), (1300, 815), (1200, 830), (1140, 870), (1080, 925), (1015, 1025), (975, 1140), (945, 1185))),
    voronka=(B, b_((735, 1650), (775, 1560), (755, 1430), (765, 1300), (775, 1215), (800, 1160))),
    osetr=(A, a_((1315, 1190), (1330, 1130), (1400, 1090), (1470, 1100), (1525, 1120), (1505, 1040), (1498, 995), (1590, 940), (1700, 888), (1800, 880), (1880, 872), (1905, 830), (1890, 700), (1925, 590), (1890, 480), (1880, 400), (1875, 300), (1862, 240))),
    oka=(A, a_((60, 1230), (40, 1160), (10, 1140))),
    oka2=(A, a_((8, 848), (122, 915), (215, 928), (300, 957), (400, 928), (482, 950), (560, 890), (635, 862), (618, 812), (680, 745), (725, 660), (752, 595), (725, 565), (748, 500), (762, 425), (870, 376), (935, 400), (1000, 428), (1160, 436), (1300, 440), (1380, 445), (1430, 395), (1560, 400), (1700, 440), (1760, 380), (1850, 300), (1858, 180), (1960, 125))),
    shat=(A, a_((1540, 1420), (1495, 1362), (1370, 1325), (1240, 1328), (1140, 1330))),
    don=(A, a_((1552, 1468), (1615, 1520), (1637, 1600), (1660, 1660), (1690, 1720), (1680, 1780))))
del JOBS['oka']
def job(k): Q, P = JOBS[k]; return k, clean(Q.river(P, 5))
from multiprocessing import Pool
with Pool(4) as pool: R = dict(pool.map(job, list(JOBS), chunksize=1))
R['oka'] = R.pop('oka2')
json.dump(R, open(os.path.join(HERE, '../../src/rivers.json'), 'w')); print({k: len(v) for k, v in R.items()})
for nm, Q in (('a', A), ('b', B)):
    H = Q.H; lo, hi = np.percentile(H, 1), np.percentile(H, 99); im = Image.fromarray((np.clip((H - lo) / (hi - lo), 0, 1) * 235).astype(np.uint8)).convert('RGB'); d = ImageDraw.Draw(im)
    for r in R.values(): d.line([Q.px(*p) for p in r], fill=(90, 170, 255), width=3)
    for n, a, b in (('Тула', 37.62, 54.193), ('Косая Гора', 37.55, 54.12), ('Ревякино', 37.67, 54.36), ('Лаптево', 37.69, 54.48), ('Венёв', 38.26, 54.35), ('Кашира', 38.15, 54.84), ('Серпухов', 37.41, 54.92), ('Алексин', 37.06, 54.51), ('Дедилово', 37.93, 53.99), ('Сталиногорск', 38.29, 54.01)):
        x, y = Q.px(a, b); d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 90, 60))
    im.save(f'/tmp/claude-0/s/165051780729/scratchpad/triv_{nm}.jpg'); print(im.size)
