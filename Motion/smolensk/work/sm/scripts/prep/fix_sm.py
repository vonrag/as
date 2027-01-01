# геоданные «Смоленска»: убрать послевоенные водохранилища, выделить Днепр (в окне у Смоленска — русло по рельефу z11), Западную Двину, Десну, Волгу
import json, sys
from smgeo import LON0, LON1, LAT0, LAT1
G = json.load(open('geodata_raw.json')); RV = json.load(open('../../src/rivers.json'))
def bb(r): xs = [p[0] for p in r]; ys = [p[1] for p in r]; return min(xs), max(xs), min(ys), max(ys)
DROP = ((34.45, 55.82), (35.01, 55.87), (33.06, 54.17), (30.25, 50.60), (31.43, 49.75), (31.89, 48.97), (33.54, 48.52), (33.54, 46.83), (40.00, 57.45), (42.11, 47.53), (23.99, 54.78), (26.95, 48.55), (26.97, 54.43), (27.33, 53.95), (39.14, 51.55), (36.79, 49.88), (37.76, 57.25))
def drop(l): a, b, c, d = bb(l[0]); return any(abs(a - x) < 0.03 and abs(c - y) < 0.03 for x, y in DROP)
n0 = len(G['lakes']); G['lakes'] = [l for l in G['lakes'] if not drop(l)]; print('lakes', n0, '->', len(G['lakes']))
R = json.load(open(sys.argv[1]))
MAIN = {'Dnipro': 'Dnepr', 'Dnepre': 'Dnepr', 'Daugava': 'Dvina', 'Desna': 'Desna', 'Volga': 'Volga', 'Oka': 'Oka', 'Byarezina': 'Berezina'}
inw = lambda p: 31.80 <= p[0] <= 33.42 and 54.62 <= p[1] <= 55.05
for f in R['features']:
    nm = MAIN.get(f['properties'].get('name') or '')
    if not nm: continue
    g = f['geometry']; L = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    for ln in L:
        pts = [[round(p[0], 3), round(p[1], 3)] for p in ln if LON0 - 1 <= p[0] <= LON1 + 1 and LAT0 - 1 <= p[1] <= LAT1 + 1]
        if len(pts) < 2: continue
        if nm == 'Dnepr' and any(inw(p) for p in pts):
            i = next(k for k, p in enumerate(pts) if inw(p)); j = max(k for k, p in enumerate(pts) if inw(p))
            a, b = pts[:i], pts[j + 1:]; D = RV['dnepr']; print('Dnepr cut', i, j, len(pts), a[-1] if a else None, b[0] if b else None, D[0], D[-1])
            pts = D + b if b else a + [D[0]]
        G['rivers'] = [r for r in G['rivers'] if r['n'] not in ('Dnepr',)] if nm == 'Dnepr' and not G.get('dn') else G['rivers']
        if nm == 'Dnepr': G['dn'] = 1
        G['rivers'].append({'n': nm + '_', 'p': pts}); print(nm, len(pts), pts[0], pts[-1])
G.pop('dn', None)
json.dump(G, open('../../src/geodata.json', 'w'), separators=(',', ':'), ensure_ascii=False)
