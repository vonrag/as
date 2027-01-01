import json, math
import os
BB=(2.5,45.5,50.5,67.0)   # lon0,lat0,lon1,lat1 — обрезка данных
D=os.environ.get('MSDATA','/tmp/claude-0/s/165051780729/scratchpad/mosdata')
os.chdir(D)
def clip_ring(ring, bb=BB):
    def clip(pts, inside, inter):
        out=[]
        for i in range(len(pts)):
            a=pts[i-1]; b=pts[i]
            ia,ib=inside(a),inside(b)
            if ib:
                if not ia: out.append(inter(a,b))
                out.append(b)
            elif ia: out.append(inter(a,b))
        return out
    lo0,la0,lo1,la1=bb
    pts=[tuple(p[:2]) for p in ring]
    if pts and pts[0]==pts[-1]: pts=pts[:-1]
    def ix(xc):
        return lambda a,b:(xc, a[1]+(b[1]-a[1])*(xc-a[0])/(b[0]-a[0]))
    def iy(yc):
        return lambda a,b:(a[0]+(b[0]-a[0])*(yc-a[1])/(b[1]-a[1]), yc)
    for ins,it in ((lambda p:p[0]>=lo0,ix(lo0)),(lambda p:p[0]<=lo1,ix(lo1)),(lambda p:p[1]>=la0,iy(la0)),(lambda p:p[1]<=la1,iy(la1))):
        if not pts: break
        pts=clip(pts,ins,it)
    return pts
def rb(p,n=3): return [round(p[0],n),round(p[1],n)]
def bbox_ring(r):
    xs=[p[0] for p in r]; ys=[p[1] for p in r]; return min(xs),min(ys),max(xs),max(ys)
def hit(b): return not (b[2]<BB[0] or b[0]>BB[2] or b[3]<BB[1] or b[1]>BB[3])
def polys_of(g):
    if g['type']=='Polygon': return [g['coordinates']]
    if g['type']=='MultiPolygon': return g['coordinates']
    return []
def conv_polys(g, n=3, minpts=4):
    out=[]
    for poly in polys_of(g):
        if not hit(bbox_ring(poly[0])): continue
        rings=[]
        for k,r in enumerate(poly):
            if not hit(bbox_ring(r)): continue
            c=clip_ring(r)
            # убираем дубли подряд
            d=[]
            for p in c:
                q=rb(p,n)
                if not d or d[-1]!=q: d.append(q)
            if len(d)>=minpts: rings.append(d)
        if rings and len(rings[0])>=minpts: out.append(rings)
    return out
L=json.load(open('/tmp/claude-0/s/165051780729/scratchpad/ne10_land.geojson'))
countries={'L':[]}
for f in L['features']:
    countries['L'].extend(conv_polys(f['geometry']))
C=json.load(open('ne_10m_admin_0_countries.geojson'))
SOV={'RUS','UKR','MDA','GEO','BLR','ARM','AZE','LTU','LVA','EST'}
countries['N']=[]; countries['T']=[]; countries['F']=[]   # N — ось и занятые страны, T — нейтральные, F — Финляндия
NEU={'TUR','SWE','CHE','SYR','IRQ','IRN','CYP','CYN','ESP','PRT','IRL'}
for f in C['features']:
    if f['properties']['ADM0_A3'] not in SOV: countries['F' if f['properties']['ADM0_A3'] in ('FIN','ALD') else 'T' if f['properties']['ADM0_A3'] in NEU else 'N'].extend(conv_polys(f['geometry']))
print('non-USSR',len(countries['N']))
print('land',len(countries['L']),sum(len(r) for p in countries['L'] for r in p))
lakes=[]
seen=set()
for fn in ('ne_10m_lakes.geojson','ne_10m_lakes_europe.geojson'):
    D=json.load(open(fn))
    for f in D['features']:
        if not f['geometry']: continue
        pl=conv_polys(f['geometry'])
        for p in pl:
            b=bbox_ring(p[0]); key=(round(b[0],2),round(b[1],2),round(b[2],2),round(b[3],2))
            if key in seen: continue
            seen.add(key); lakes.append(p)
print('lakes',len(lakes),sum(len(r) for p in lakes for r in p))
R=json.load(open('ne_10m_rivers_europe.geojson'))
rivers=[]
for f in R['features']:
    g=f['geometry']
    if not g: continue
    lines=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
    for ln in lines:
        if not hit(bbox_ring(ln)): continue
        if (f['properties'].get('scalerank') or 12)>10 and not f['properties'].get('name'): continue
        rivers.append({'n':f['properties'].get('name'),'p':[rb(p) for p in ln if BB[0]<=p[0]<=BB[2] and BB[1]<=p[1]<=BB[3]]})
rivers=[r for r in rivers if len(r['p'])>=2]
print('rivers',len(rivers),sum(len(r['p']) for r in rivers))
json.dump({'countries':countries,'lakes':lakes,'rivers':rivers},open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'geodata_raw.json'),'w'),separators=(',',':'),ensure_ascii=False)
import os; print(os.path.getsize(os.path.join(os.path.dirname(os.path.abspath(__file__)),'geodata_raw.json'))/1e6,'MB')
