# Natural Earth 10m (страны, озёра, реки) → src/geodata.json; штаты США (us-atlas) добавляет us_states.mjs
import json, math, os, sys
from mxgeo import LON0, LON1, LAT0, LAT1
D = os.environ.get('MXDATA', '/tmp/claude-0/s/165051780729/scratchpad/mxdata')
WF = '/tmp/claude-0/s/165051780729/scratchpad/wfdata'
BB = (LON0 - 1, LAT0 - 1, LON1 + 1, LAT1 + 1)
def clip_ring(ring, bb=BB):
    def clip(pts, inside, inter):
        out = []
        for i in range(len(pts)):
            a = pts[i-1]; b = pts[i]
            ia, ib = inside(a), inside(b)
            if ib:
                if not ia: out.append(inter(a, b))
                out.append(b)
            elif ia: out.append(inter(a, b))
        return out
    lo0, la0, lo1, la1 = bb
    pts = [tuple(p[:2]) for p in ring]
    if pts and pts[0] == pts[-1]: pts = pts[:-1]
    ix = lambda xc: (lambda a, b: (xc, a[1] + (b[1]-a[1])*(xc-a[0])/(b[0]-a[0])))
    iy = lambda yc: (lambda a, b: (a[0] + (b[0]-a[0])*(yc-a[1])/(b[1]-a[1]), yc))
    for ins, it in ((lambda p: p[0] >= lo0, ix(lo0)), (lambda p: p[0] <= lo1, ix(lo1)), (lambda p: p[1] >= la0, iy(la0)), (lambda p: p[1] <= la1, iy(la1))):
        if not pts: break
        pts = clip(pts, ins, it)
    return pts
def rb(p, n=3): return [round(p[0], n), round(p[1], n)]
def bbox_ring(r):
    xs = [p[0] for p in r]; ys = [p[1] for p in r]; return min(xs), min(ys), max(xs), max(ys)
def hit(b): return not (b[2] < BB[0] or b[0] > BB[2] or b[3] < BB[1] or b[1] > BB[3])
def polys_of(g):
    if g['type'] == 'Polygon': return [g['coordinates']]
    if g['type'] == 'MultiPolygon': return g['coordinates']
    return []
def conv_polys(g, n=3, minpts=4):
    out = []
    for poly in polys_of(g):
        if not hit(bbox_ring(poly[0])): continue
        rings = []
        for r in poly:
            if not hit(bbox_ring(r)): continue
            c = clip_ring(r); d = []
            for p in c:
                q = rb(p, n)
                if not d or d[-1] != q: d.append(q)
            if len(d) >= minpts: rings.append(d)
        if rings and len(rings[0]) >= minpts: out.append(rings)
    return out
C = json.load(open(WF + '/ne_10m_admin_0_countries.geojson'))
KEEP = {'USA': 'US', 'MEX': 'MX', 'CAN': 'CA', 'CUB': 'CU', 'GTM': 'GT', 'BLZ': 'BZ', 'HND': 'HN', 'SLV': 'SV', 'NIC': 'NI', 'CRI': 'CR', 'PAN': 'PA', 'BHS': 'BS', 'JAM': 'JM', 'HTI': 'HT', 'DOM': 'DO', 'COL': 'CO'}
countries = {}
for f in C['features']:
    a = f['properties']['ADM0_A3']
    if a in KEEP:
        pl = conv_polys(f['geometry'])
        countries.setdefault(KEEP[a], []).extend(pl)
print({k: (len(v), sum(len(r) for p in v for r in p)) for k, v in countries.items()})
lakes = []; seen = set()
for fn in (WF + '/ne_10m_lakes.geojson',):
    L = json.load(open(fn))
    for f in L['features']:
        if not f['geometry']: continue
        for p in conv_polys(f['geometry']):
            b = bbox_ring(p[0]); key = tuple(round(v, 2) for v in b)
            if key in seen: continue
            seen.add(key); lakes.append(p)
print('lakes', len(lakes), sum(len(r) for p in lakes for r in p))
R = json.load(open(D + '/ne_10m_rivers_lake_centerlines.geojson'))
rivers = []
for f in R['features']:
    g = f['geometry']
    if not g: continue
    lines = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    nm = f['properties'].get('name'); sr = f['properties'].get('scalerank') or 12
    for ln in lines:
        if not hit(bbox_ring(ln)): continue
        if sr > 9 and not nm: continue
        pts = [rb(p) for p in ln if BB[0] <= p[0] <= BB[2] and BB[1] <= p[1] <= BB[3]]
        if len(pts) >= 2: rivers.append({'n': nm, 'p': pts})
print('rivers', len(rivers), sum(len(r['p']) for r in rivers))
names = sorted(set(r['n'] for r in rivers if r['n']))
print(names)
json.dump({'countries': countries, 'lakes': lakes, 'rivers': rivers}, open('geodata_raw.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(os.path.getsize('geodata_raw.json') / 1e6, 'MB')
