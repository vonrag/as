# сборка src/geodata.json: суша, Корея (граница по Ялуцзян — Туманган из Natural Earth), СССР/Япония — нейтральные, водохранилище, дороги, реки
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chgeo import *
SC='/tmp/claude-0/s/165051780729/scratchpad/'; D=SC+'chdata/'
pr=lambda p:[round(v,3) for v in proj(p[0],p[1])]
C=json.load(open(SC+'mosdata/ne_10m_admin_0_countries.geojson'))
def polys(a):
    for f in C['features']:
        if f['properties']['ADM0_A3']==a:
            g=f['geometry']; return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
prk=max(polys('PRK'),key=lambda p:len(p[0]))[0]; prk=prk[:-1] if prk[0]==prk[-1] else prk
def near(a): return min(range(len(prk)),key=lambda i:(prk[i][0]-a[0])**2+(prk[i][1]-a[1])**2)
i,j=near((124.35,39.93)),near((130.69,42.29)); n=len(prk)
a=[prk[(i+k)%n] for k in range((j-i)%n+1)]; b=[prk[(i-k)%n] for k in range((i-j)%n+1)]
bd=max((a,b),key=lambda q:max(p[1] for p in q)); print('граница',len(bd),bd[0],bd[-1],max(p[1] for p in bd))
korea=[pr(p) for p in bd]+[pr(p) for p in [(131.4,42.2),(131.4,37.0),(129.6,35.0),(129.0,33.5),(125.5,32.9),(123.6,34.5),(123.9,39.4)]]
rus=max(polys('RUS'),key=lambda p:len(p[0]))[0]; # граница СССР: только хвост у Тумангана и Приморье
def clip(ring,lo0,la0,lo1,la1):
    def c(P,ins,ix):
        o=[]
        for k in range(len(P)):
            u,v=P[k-1],P[k]
            if ins(v):
                if not ins(u): o.append(ix(u,v))
                o.append(v)
            elif ins(u): o.append(ix(u,v))
        return o
    X=lambda xc:(lambda u,v:(xc,u[1]+(v[1]-u[1])*(xc-u[0])/(v[0]-u[0]))); Y=lambda yc:(lambda u,v:(u[0]+(v[0]-u[0])*(yc-u[1])/(v[1]-u[1]),yc))
    P=[tuple(q[:2]) for q in ring]
    for ins,ix in ((lambda p:p[0]>=lo0,X(lo0)),(lambda p:p[0]<=lo1,X(lo1)),(lambda p:p[1]>=la0,Y(la0)),(lambda p:p[1]<=la1,Y(la1))): P=c(P,ins,ix) if P else P
    return P
russia=[[pr(p) for p in clip(r[0],122,33,133,45)] for r in polys('RUS')]; russia=[r for r in russia if len(r)>3]
japan=[[pr(p) for p in clip(r[0],122,33,133,45)] for r in polys('JPN')]; japan=[r for r in japan if len(r)>3]
R=json.load(open(SC+'mxdata/ne_10m_rivers_lake_centerlines.geojson')); riv=[]
for f in R['features']:
    g=f['geometry']; nm=f['properties'].get('name')
    if not g or nm not in('Tumen','Han','Namhan','Yalu','Nakdong','Di’er Songhua','Erdao','Liao'): continue
    for l in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):
        q=[pr(p) for p in l if 122.5<p[0]<132.5 and 33.5<p[1]<44]
        if len(q)>2: riv.append(q)
land=json.load(open(D+'land.json')); land=[r for r in land if (max(p[0] for p in r)-min(p[0] for p in r))+(max(p[1] for p in r)-min(p[1] for p in r))>2.4]
out={'land':land,'korea':korea,'border':[pr(p) for p in bd],'russia':russia,'japan':japan,'lake':json.load(open(D+'lake.json'))[0],'road':json.load(open(D+'road.json')),'rivers':riv}
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/geodata.json'),'w').write(json.dumps(out,separators=(',',':')))
print({k:len(v) for k,v in out.items()}, os.path.getsize(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/geodata.json'))//1024,'КБ')
