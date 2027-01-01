"""Реки: Москва-река (Можайск — Коломенское), Днепр у Могилёва, Клязьма/канал — по рельефу z11/z12 через известные точки; остальное — из прошлых роликов.
usage: VZDATA=… python3 -I scripts/prep/rivers.py → src/rivers.json"""
import heapq, json, math, os
import numpy as np
from PIL import Image, ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
D = os.environ.get('VZDATA', '/tmp/claude-0/s/165051780729/scratchpad/vzdata'); HERE = os.path.dirname(os.path.abspath(__file__)); MO = os.path.join(HERE, '../../../../../')
src = open(MO + 'podolsk/work/pk/scripts/prep/rivers.py', encoding='utf-8').read()
i, j = src.index('class Relief'), src.index("if __name__")
exec(src[i:j])
A = Relief(11, 35.42, 38.58, 55.2, 55.95, 2, 12); B = Relief(12, 37.31, 37.94, 55.61, 55.91, 1, 14); C = Relief(11, 29.97, 30.73, 53.72, 54.08, 1, 12)
def b_(*P): return [B.ll((x - 4) * 2.048, (y - 4) * 2.048) for x, y in P]          # точки по картинке рельефа z12
def c_(*P): return [C.ll((x - 1012) * 1.8286, (y - 91) * 1.8286) for x, y in P]
JOBS = dict(
    moskva=(B, b_((8, 436), (45, 402), (72, 350), (118, 292), (160, 242), (205, 240), (245, 275), (258, 312), (216, 328), (206, 364), (250, 376), (246, 440), (270, 464), (298, 440), (292, 402), (330, 412), (372, 452), (435, 438), (405, 495), (402, 540), (440, 536), (492, 455), (516, 446), (545, 458), (560, 512), (525, 558), (524, 600), (590, 602), (580, 680), (624, 712), (700, 722), (722, 752), (752, 770), (830, 792), (862, 830))),
    moskvaw=(A, [(35.55, 55.57), (35.75, 55.565), (35.95, 55.53), (36.05, 55.52), (36.22, 55.55), (36.47, 55.60), (36.66, 55.65), (36.86, 55.725), (37.03, 55.725), (37.10, 55.705), (37.17, 55.745), (37.27, 55.735), (37.29, 55.785), (37.325, 55.795)]),
    moskvae=(A, [(37.86, 55.625), (37.95, 55.60), (38.08, 55.55), (38.2, 55.53), (38.35, 55.45), (38.5, 55.40), (38.56, 55.33)]),
    yauza=(B, b_((600, 92), (545, 150), (572, 245), (625, 310), (625, 365), (600, 425), (566, 447), (545, 456))),
    dneprm=(C, c_((1385, 95), (1398, 180), (1412, 300), (1442, 372), (1466, 412), (1452, 446), (1380, 458), (1336, 488), (1324, 560), (1312, 620), (1335, 700), (1345, 785))))
def job(k): Q, P = JOBS[k]; return k, Q.river(P, 5)
from multiprocessing import Pool
with Pool(4) as pool: R = dict(pool.map(job, list(JOBS), chunksize=1))
for p, ks in (('smolensk/work/sm', ('dnepr', 'vop', 'desna')), ('vyazma/work/vz', ()), ('podolsk/work/pk', ('luzha', 'vypreyka', 'protva', 'nara', 'ugra', 'izver', 'shanya', 'pakhra')), ('tula/work/tl', ('upa', 'tulitsa', 'voronka', 'osetr', 'oka', 'shat', 'don'))):
    r = json.load(open(MO + p + '/src/rivers.json')); R.update({k: r[k] for k in ks})
r = json.load(open(MO + 'vyazma/work/vz/src/rivers.json')); R['ugraw'] = [p for p in r['ugra'] if p[0] < 35.03]
# канал Москва — Волга: рукотворный, по известным точкам
R['canal'] = [[37.122, 56.735], [37.18, 56.70], [37.25, 56.62], [37.36, 56.52], [37.44, 56.43], [37.51, 56.348], [37.487, 56.293], [37.49, 56.23], [37.515, 56.16], [37.545, 56.10], [37.56, 56.04], [37.52, 55.985], [37.475, 55.95], [37.455, 55.90], [37.462, 55.855], [37.46, 55.825], [37.452, 55.805]]
json.dump(R, open(os.path.join(HERE, '../../src/rivers.json'), 'w')); print({k: len(v) for k, v in R.items()})
for nm, Q in (('b', B), ('c', C), ('a', A)):
    H = Q.H; lo, hi = np.percentile(H, 1), np.percentile(H, 99); im = Image.fromarray((np.clip((H - lo) / (hi - lo), 0, 1) * 235).astype(np.uint8)).convert('RGB'); d = ImageDraw.Draw(im)
    for r in R.values(): d.line([Q.px(*p) for p in r], fill=(90, 170, 255), width=4)
    for a, b in ((37.6176, 55.7517), (30.34, 53.91), (30.26, 53.86)): x, y = Q.px(a, b); d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(255, 90, 60))
    im.save(f'/tmp/claude-0/s/165051780729/scratchpad/dgriv_{nm}.jpg'); print(im.size)
