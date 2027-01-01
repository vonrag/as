"""Собирает src/geodata.json (страны, озёра, реки, штаты) и src/front.ts (ручная геометрия: граница 1848, уступка, полоса Нуэсес–Рио-Гранде,
фронт Тейлора, маршруты Скотта и Керни) из geodata_raw.json + us_states_raw.json.
Запуск: python3 front_gen.py  (из scripts/prep)."""
import json, math, os
from mxgeo import proj, unproj

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'src')
G = json.load(open(os.path.join(HERE, 'geodata_raw.json')))
S = json.load(open(os.path.join(HERE, 'us_states_raw.json')))

# ── 1. геоданные для карты ──
keep = ['US', 'MX', 'CA', 'CU', 'GT', 'BZ', 'HN', 'SV', 'NI', 'CR', 'PA', 'BS', 'JM', 'HT', 'DO', 'CO']
def area(r):  # прямоугольная оценка площади кольца — для отсева островков
    xs = [p[0] for p in r]; ys = [p[1] for p in r]
    return (max(xs) - min(xs)) * (max(ys) - min(ys))
countries = {}
for k in keep:
    polys = G['countries'].get(k, [])
    polys = [p for p in polys if area(p[0]) > 0.0009]
    if polys: countries[k] = polys
geo = {'countries': countries, 'lakes': G['lakes'], 'rivers': G['rivers'], 'states': S['states'], 'csaLine': S['csaLine'], 'slaveLine': S['slaveLine'],
       'CSA': S['CSA'], 'SLAVE46': S['SLAVE46']}
json.dump(geo, open(os.path.join(SRC, 'geodata.json'), 'w'), separators=(',', ':'))
print('geodata.json', os.path.getsize(os.path.join(SRC, 'geodata.json')) // 1024, 'KB')

# ── 2. граница США–Мексика из общих вершин Natural Earth: Сан-Диего → Мексиканский залив ──
us = [p[0] for p in G['countries']['US']]
mx = [p[0] for p in G['countries']['MX']]
usset = {(round(x, 3), round(y, 3)) for r in us for x, y in r}
ring = max(mx, key=len)
n = len(ring)
flags = [(round(x, 3), round(y, 3)) in usset for x, y in ring]
start = flags.index(False)
best, cur = [], []
for k in range(n):
    i = (start + k) % n
    if flags[i]: cur.append(i)
    else:
        if len(cur) > len(best): best = cur
        cur = []
if len(cur) > len(best): best = cur
chain = [ring[i] for i in best]
if chain[0][0] > chain[-1][0]: chain.reverse()
assert abs(chain[0][0] + 117.125) < 0.05 and abs(chain[-1][0] + 97.139) < 0.05, (chain[0], chain[-1])
print('border chain', len(chain), chain[0], chain[-1])
def near(c, lon, lat): return min(range(len(c)), key=lambda i: (c[i][0] - lon) ** 2 + (c[i][1] - lat) ** 2)
I_ELPASO = near(chain, -106.53, 31.76)
I_COLO = near(chain, -114.72, 32.71)
I_EAGLE = near(chain, -100.49, 28.71)
I_LAREDO = near(chain, -99.50, 27.50)
print('idx elpaso/colorado/eagle/laredo', I_ELPASO, I_COLO, I_EAGLE, I_LAREDO)

# ── утилиты ──
def plen(pts):
    P = [proj(*p) for p in pts]
    return [0.0] + [sum(math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1]) for j in range(i)) for i in range(len(P) - 1)]
def resample(pts, m):
    P = [proj(*p) for p in pts]
    L = [0.0]
    for i in range(len(P) - 1): L.append(L[-1] + math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]))
    tot = L[-1]; out = []; j = 0
    for k in range(m):
        d = tot * k / (m - 1)
        while j < len(L) - 2 and L[j + 1] < d: j += 1
        u = 0 if L[j + 1] == L[j] else (d - L[j]) / (L[j + 1] - L[j])
        out.append((pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u))
    return out
def thin(pts, dmin=0.04):
    o = [pts[0]]
    for p in pts[1:-1]:
        if math.hypot(p[0] - o[-1][0], p[1] - o[-1][1]) >= dmin: o.append(p)
    o.append(pts[-1]); return o
def fmt(pts): return '[' + ','.join('[%.3f,%.3f]' % (p[0], p[1]) for p in pts) + ']'

# ── 3. Хила (граница 1848 по реке) ──
gila = [r for r in G['rivers'] if r['n'] == 'Gila']
gA = next(r['p'] for r in gila if abs(r['p'][0][0] + 108.204) < 0.01 and len(r['p']) > 100)
gB = next(r['p'] for r in gila if abs(r['p'][0][0] + 111.256) < 0.01 and len(r['p']) > 100)
GILA = [tuple(p) for p in gA] + [tuple(p) for p in gB[1:]]            # исток → устье, запад
GILA_MOUTH = (-114.72, 32.72)
print('gila', len(GILA), GILA[0], GILA[-1])

# ── 4. граница 1848: Тихий океан → Колорадо → Хила → зап. граница Нью-Мексико → 32°22' → Рио-Гранде → залив ──
sd_to_colo = [tuple(p) for p in chain[:I_COLO + 1]]
up_gila = list(reversed(GILA))                                      # от устья к истоку
NEWB = sd_to_colo + [GILA_MOUTH] + up_gila + [(-108.20, 33.40), (-108.20, 32.37), (-106.62, 32.37)] + [tuple(p) for p in chain[I_ELPASO:]]
NEWB = thin(NEWB, 0.03)
print('NEWB', len(NEWB))

# ── 5. полоса Гадсдена: юг Аризоны и Нью-Мексико (куплена в 1853; на карте всегда «мексиканская») ──
GADS = [(-106.62, 32.37), (-108.20, 32.37), (-108.20, 33.40)] + GILA + [(-114.70, 32.725)] + [tuple(p) for p in chain[I_COLO:I_ELPASO + 1]]
GADS = thin(GADS, 0.03)

# ── 6. полоса Нуэсес — Рио-Гранде ──
NUECES = [(-97.43, 27.84), (-97.72, 27.97), (-98.05, 28.25), (-98.35, 28.47), (-98.78, 28.55), (-99.30, 28.66), (-99.75, 28.88), (-100.02, 29.35), (-100.12, 29.80)]
STRIP = NUECES + [(-101.30, 29.634)] + [tuple(p) for p in reversed(chain[near(chain, -101.304, 29.634):])] + [(-97.43, 27.84)]
STRIP = thin(STRIP, 0.03)
# граница Техаса по Рио-Гранде (Рио-Гранде до залива)
RG = [tuple(p) for p in chain[I_ELPASO:]]

# ── 7. фронт Тейлора на севере: три фазы от Игл-Пасс до устья Рио-Гранде (равное число вершин) ──
eagle = tuple(chain[I_EAGLE]); mouth = tuple(chain[-1])
F0 = [tuple(p) for p in chain[I_EAGLE:]]
F0 = F0[::-1]  # от устья к Игл-Пасс — для единообразия направления поменяем ниже
F1 = [eagle, (-101.05, 27.7), (-101.15, 26.7), (-100.95, 25.95), (-100.62, 25.45), (-99.9, 25.15), (-99.05, 25.3), (-98.2, 25.55), (-97.45, 25.78), mouth]
F2 = [eagle, (-101.9, 27.95), (-102.15, 26.8), (-102.0, 25.6), (-101.7, 24.85), (-100.7, 24.45), (-99.7, 24.5), (-98.7, 24.85), (-97.8, 25.35), mouth]
NPTS = 56
NPH = [resample([tuple(p) for p in chain[I_EAGLE:]], NPTS), resample(F1, NPTS), resample(F2, NPTS)]
NCHAIN = [tuple(p) for p in chain[I_EAGLE:]][::-1]   # устье → Игл-Пасс (замыкание клина)

# ── 8. маршруты ──
SCOTT = [(-96.13, 19.18), (-96.45, 19.28), (-96.65, 19.38), (-96.92, 19.53), (-97.25, 19.57), (-97.65, 19.30), (-98.2, 19.04), (-98.55, 19.22), (-98.85, 19.38), (-99.13, 19.43)]
KEARNY1 = [(-94.92, 39.35), (-97.5, 38.9), (-100.0, 38.1), (-102.5, 37.4), (-104.5, 36.5), (-105.94, 35.69)]
KEARNY2 = [(-105.94, 35.69), (-107.4, 34.6), (-109.0, 33.4), (-111.0, 33.1), (-113.0, 32.85), (-115.6, 32.75), (-117.1, 32.8)]
TAYLOR = [(-97.38, 27.80), (-97.35, 27.2), (-97.4, 26.6), (-97.5, 26.0)]            # Корпус-Кристи → Рио-Гранде
TAYLOR2 = [(-97.5, 25.95), (-98.5, 25.9), (-99.6, 25.8), (-100.31, 25.67)]          # Матаморос → Монтеррей (для стрелки)
TAYLOR3 = [(-100.31, 25.67), (-100.7, 25.55), (-101.0, 25.32)]                       # Монтеррей → Буэна-Виста
LANDING = [(-95.15, 19.55), (-95.6, 19.4), (-96.13, 19.2)]                           # десант с моря

# ── 9. запись front.ts ──
out = []
out.append('// Сгенерировано scripts/prep/front_gen.py — не править руками.\nexport type LL = [number, number];')
def put(name, pts): out.append(f'export const {name}: LL[] = {fmt(pts)};')
put('NEWB', NEWB); put('GADS', GADS); put('STRIP', STRIP); put('NUECES', NUECES); put('RG', RG)
put('NCHAIN', NCHAIN); put('SCOTT', SCOTT); put('KEARNY1', KEARNY1); put('KEARNY2', KEARNY2)
put('TAYLOR', TAYLOR); put('TAYLOR2', TAYLOR2); put('TAYLOR3', TAYLOR3); put('LANDING', LANDING)
out.append('export const NPH: LL[][] = [' + ','.join(fmt(p) for p in NPH) + '];')
open(os.path.join(SRC, 'front.ts'), 'w').write('\n'.join(out) + '\n')
print('front.ts', os.path.getsize(os.path.join(SRC, 'front.ts')) // 1024, 'KB')
