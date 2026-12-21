# геоданные «Киевского котла»: убрать водохранилища на Днепре (в 1941 их не было), добавить сам Днепр (NE 10m rivers)
import json, sys
from kvgeo import LON0, LON1, LAT0, LAT1
G = json.load(open('geodata_raw.json'))
DROP = {1, 5, 6, 7, 8, 32, 33}
G['lakes'] = [l for i, l in enumerate(G['lakes']) if i not in DROP]
R = json.load(open(sys.argv[1]))
for f in R['features']:
    if (f['properties'].get('name') or '') == 'Dnipro':
        g = f['geometry']; L = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
        for ln in L:
            pts = [[round(p[0], 3), round(p[1], 3)] for p in ln if LON0 - 1 <= p[0] <= LON1 + 1 and LAT0 - 1 <= p[1] <= LAT1 + 1]
            if len(pts) >= 2: G['rivers'].append({'n': 'Dnepr', 'p': pts})
json.dump(G, open('../../src/geodata.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('lakes', len(G['lakes']), 'rivers', len(G['rivers']))
