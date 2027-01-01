# геоданные «Дороги на Москву»: убрать послевоенные водохранилища; крупные реки — отдельным слоем (имя с «_»); где есть русло по рельефу — вырезать грубую линию
import json, sys
G = json.load(open('geodata_raw.json')); LON0, LON1, LAT0, LAT1 = 8.0, 48.5, 43.0, 62.5
def bb(r): xs = [p[0] for p in r]; ys = [p[1] for p in r]; return min(xs), max(xs), min(ys), max(ys)
DROP = ((34.45, 55.82), (35.01, 55.87), (33.06, 54.17), (30.25, 50.60), (31.43, 49.75), (31.89, 48.97), (33.54, 48.52), (33.54, 46.83), (40.00, 57.45), (42.11, 47.53), (23.99, 54.78), (26.95, 48.55), (26.97, 54.43), (27.33, 53.95), (39.14, 51.55), (36.79, 49.88), (37.76, 57.25), (37.09, 58.02), (45.64, 50.18), (42.58, 56.60), (45.19, 56.06), (47.76, 52.05))
n0 = len(G['lakes']); G['lakes'] = [l for l in G['lakes'] if not any(abs(bb(l[0])[0] - x) < 0.03 and abs(bb(l[0])[2] - y) < 0.03 for x, y in DROP)]; print('lakes', n0, '->', len(G['lakes']))
R = {'features': [f for a in sys.argv[1:] for f in json.load(open(a))['features']]}
MAIN = {'Dnipro': 'Dnepr', 'Dnepre': 'Dnepr', 'Dnepr': 'Dnepr', 'Daugava': 'Dvina', 'Desna': 'Desna', 'Volga': 'Volga', 'Oka': 'Oka', 'Byarezina': 'Berezina', 'Neman': 'Neman', 'Nemunas': 'Neman', 'Zakhidnyy Buh': 'Bug', 'Bug': 'Bug', 'Prypyat': 'Pripyat', 'Don': 'Don', 'Wisła': 'Wisla', 'Vistula': 'Wisla'}
WIN = {'Dnepr': [(31.80, 33.42, 54.62, 55.05), (30.2, 30.5, 53.72, 54.08)], 'Oka': [(36.2, 38.91, 54.4, 55.12)], 'Desna': [(33.25, 33.35, 54.35, 54.6)], 'Don': [(38.3, 38.55, 53.75, 54.05)]}
G['rivers'] = [r for r in G['rivers'] if (r['n'] or '') not in MAIN and r['n'] != 'Vazuza']
for f in R['features']:
    nm = MAIN.get(f['properties'].get('name') or '')
    if not nm or not f['geometry']: continue
    g = f['geometry']
    for ln in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
        if nm == 'Oka' and abs(ln[0][0] - 38.135) < 0.01: continue        # Упа, подписанная «Окой»
        cur = []
        for p in ln + [None]:
            ok = p is not None and LON0 <= p[0] <= LON1 and LAT0 <= p[1] <= LAT1 and not any(a <= p[0] <= b and c <= p[1] <= d for a, b, c, d in WIN.get(nm, []))
            if ok: cur.append([round(p[0], 3), round(p[1], 3)])
            elif cur:
                if len(cur) > 1: G['rivers'].append({'n': nm + '_', 'p': cur}); print(nm, len(cur), cur[0], cur[-1])
                cur = []
json.dump(G, open('../../src/geodata.json', 'w'), separators=(',', ':'), ensure_ascii=False)
