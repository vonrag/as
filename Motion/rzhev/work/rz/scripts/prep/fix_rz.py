# геоданные «Ржева»: убрать послевоенные водохранилища (Вазузское, Яузское, Десногорское), выделить Волгу, Вазузу, Днепр
import json, sys
from rzgeo import LON0, LON1, LAT0, LAT1
G = json.load(open('geodata_raw.json'))
def bb(r): xs = [p[0] for p in r]; ys = [p[1] for p in r]; return min(xs), max(xs), min(ys), max(ys)
def drop(l):
    a, b, c, d = bb(l[0])
    return any(abs(a - x) < 0.03 and abs(c - y) < 0.03 for x, y in ((34.45, 55.82), (35.01, 55.87), (33.06, 54.17)))
n0 = len(G['lakes']); G['lakes'] = [l for l in G['lakes'] if not drop(l)]
print('lakes', n0, '->', len(G['lakes']))
R = json.load(open(sys.argv[1]))
MAIN = {'Volga': 'Volga', 'Dnipro': 'Dnepr', 'Dnepre': 'Dnepr'}
for f in R['features']:
    nm = MAIN.get(f['properties'].get('name') or '')
    if not nm: continue
    g = f['geometry']; L = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    for ln in L:
        pts = [[round(p[0], 3), round(p[1], 3)] for p in ln if LON0 - 1 <= p[0] <= LON1 + 1 and LAT0 - 1 <= p[1] <= LAT1 + 1]
        if len(pts) >= 2: G['rivers'].append({'n': nm, 'p': pts}); print(nm, len(pts), pts[0], pts[-1])
for r in G['rivers']:
    if r['n'] in ('Volga', 'Vazuza', 'Dnepr'): print(r['n'], len(r['p']), r['p'][0], r['p'][-1])
json.dump(G, open('../../src/geodata.json', 'w'), separators=(',', ':'), ensure_ascii=False)
