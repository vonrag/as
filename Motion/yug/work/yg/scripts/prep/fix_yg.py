# геоданные «Юга»: суша = Natural Earth вне окна Чёрного моря + берег по высотам в окне; послевоенные водохранилища убраны; крупные реки — имя с «_»
import json, sys
G=json.load(open('geodata_raw.json')); K=json.load(open('coast.json')); lo0,lo1,la0,la1=K['win']
def bb(r): xs=[p[0] for p in r]; ys=[p[1] for p in r]; return min(xs),max(xs),min(ys),max(ys)
def ar(r): return sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r)))
def cut(pts,b):
    x0,x1,y0,y1=b
    def go(P,ins,it):
        o=[]
        for i in range(len(P)):
            a,c=P[i-1],P[i]; ia,ic=ins(a),ins(c)
            if ic:
                if not ia: o.append(it(a,c))
                o.append(c)
            elif ia: o.append(it(a,c))
        return o
    X=lambda v:(lambda a,c:[v,a[1]+(c[1]-a[1])*(v-a[0])/(c[0]-a[0])]); Y=lambda v:(lambda a,c:[a[0]+(c[0]-a[0])*(v-a[1])/(c[1]-a[1]),v])
    for ins,it in ((lambda p:p[0]>=x0,X(x0)),(lambda p:p[0]<=x1,X(x1)),(lambda p:p[1]>=y0,Y(y0)),(lambda p:p[1]<=y1,Y(y1))):
        if pts: pts=go(pts,ins,it)
    return pts
e=0.012; RECT=[(-180,lo0+e,-90,90),(lo1-e,180,-90,90),(lo0-e,lo1+e,-90,la0+e),(lo0-e,lo1+e,la1-e,90)]
def norm(r,hole): return r if (ar(r)>0)!=hole else r[::-1]
L=[]
for P in G['countries']['L']:
    for k,r in enumerate(P):
        for b in RECT:
            q=cut(r,b)
            if len(q)>2 and abs(ar(q))>1e-6: L.append([norm([[round(a,3),round(c,3)] for a,c in q],k>0)])
R=K['rings']; R.sort(key=lambda r:-abs(ar(r))); sg=ar(R[0])>0
for r in R: L.append([norm([[round(a,4),round(c,4)] for a,c in r],(ar(r)>0)!=sg)])
G['countries']['L']=L; print('суша',len(L),sum(len(r) for p in L for r in p))
DROP=((30.25,50.60),(31.43,49.75),(31.89,48.97),(33.54,48.52),(33.54,46.83),(42.11,47.53),(26.95,48.55),(39.14,51.55),(36.79,49.88),(37.49,49.20),(45.64,50.18),(47.76,52.05),(34.45,55.82),(33.06,54.17),(23.99,54.78),(29.07,47.28))
n0=len(G['lakes'])
def bad(l):
    b=bb(l[0]); return any(abs(b[0]-x)<0.03 and abs(b[2]-y)<0.03 for x,y in DROP) or (b[0]>lo0-0.4 and b[1]<lo1 and b[2]>la0 and b[3]<la1)
G['lakes']=[l for l in G['lakes'] if not bad(l)]; print('озёра',n0,'->',len(G['lakes']))
F=[f for a in sys.argv[1:] for f in json.load(open(a))['features']]
MAIN={'Dnipro':'Dnepr','Dnepr':'Dnepr','Daugava':'Dvina','Desna':'Desna','Volga':'Volga','Oka':'Oka','Byarezina':'Berezina','Neman':'Neman','Nemunas':'Neman','Zakhidnyy Buh':'Bug','Bug':'Bug','Prypyat':'Pripyat','Pripyat':'Pripyat','Don':'Don','Wisła':'Wisla','Vistula':'Wisla',
      'Danube':'Dunai','Bratul Chillia':'Dunai','Dniester':'Dnestr','Southern Bug':'YBug','Donets':'Donets','Prut':'Prut','Kuban':'Kuban'}
W={'Dnepr':[(30.35,31.3,49.9,50.95),(34.9,35.3,47.70,48.0)],'Don':[(39.2,40.55,46.9,47.65)]}      # здесь русло — по рельефу
G['rivers']=[r for r in G['rivers'] if (r['n'] or '') not in MAIN]
for f in F:
    nm=MAIN.get(f['properties'].get('name') or '')
    if not nm or not f['geometry']: continue
    g=f['geometry']
    for ln in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):
        cur=[]
        for p in ln+[None]:
            ok=p is not None and 8<=p[0]<=50.4 and 40<=p[1]<=60.7 and not any(a<=p[0]<=b and c<=p[1]<=d for a,b,c,d in W.get(nm,[]))
            if ok: cur.append([round(p[0],3),round(p[1],3)])
            elif cur:
                if len(cur)>1: G['rivers'].append({'n':nm+'_','p':cur})
                cur=[]
json.dump(G,open('../../src/geodata.json','w'),separators=(',',':'),ensure_ascii=False); print('реки',len(G['rivers']))
