# геоданные «Севера»: суша = Natural Earth вне окон + берег по высотам в окнах; послевоенные водохранилища убраны; крупные реки — имя с «_»
import json, sys
G=json.load(open('geodata_raw.json')); K=json.load(open('coast.json'))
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
def norm(r,hole): return r if (ar(r)>0)!=hole else r[::-1]
e=0.006; L=[norm(r,k>0) for P in G['countries']['L'] for k,r in enumerate(P)]
for w in K.values():
    lo0,lo1,la0,la1=w['win']; RECT=[(-180,lo0+e,-90,90),(lo1-e,180,-90,90),(lo0-e,lo1+e,-90,la0+e),(lo0-e,lo1+e,la1-e,90)]; N=[]
    for r in L:
        b=bb(r)
        if b[1]<lo0 or b[0]>lo1 or b[3]<la0 or b[2]>la1: N.append(r); continue
        for q in RECT:
            c=cut(r,q)
            if len(c)>2 and abs(ar(c))>1e-6: N.append(norm(c,ar(r)<0))
    L=N
L=[[[[round(a,3),round(c,3)] for a,c in r]] for r in L]
for w in K.values():
    if w['win'][0]==28.68:   # прямоугольник суши минус залив (кольцо залива обрезано окном), Котлин — суша
        r0,g,*isl=w['rings']; L.append([norm([list(p) for p in r0],False),norm([[round(a,4),round(c,4)] for a,c in cut(g,(28.68,30.55,59.60,60.28))],True)]); L+= [[norm([[round(a,4),round(c,4)] for a,c in i],False)] for i in isl]; continue
    R=sorted(w['rings'],key=lambda r:-abs(ar(r))); sg=ar(R[0])>0
    for r in R: L.append([norm([[round(a,4),round(c,4)] for a,c in r],(ar(r)>0)!=sg)])
G['countries']['L']=L; print('суша',len(L),sum(len(r) for p in L for r in p))
# Нарвское, Рыбинское, Угличское, Иваньковское (канал), Вазузское, Вилейское, Каунасское, Плявиньское, Днепровские и прочие послевоенные
DROP=((27.84,28.49),(37.76,38.31),(34.45,34.77),(33.06,33.32),(30.25,50.60),(31.43,49.75),(31.89,48.97),(33.54,48.52),(33.54,46.83),(42.11,47.53),(26.95,48.55),(39.14,51.55),(36.79,49.88),(37.49,49.20),(45.64,50.18),(47.76,52.05),(34.45,55.82),(33.06,54.17),(23.99,54.78),(29.07,47.28))
n0=len(G['lakes'])
def bad(l):
    b=bb(l[0]); return any(abs(b[0]-x)<0.03 and (abs(b[2]-y)<0.03 or abs(b[1]-y)<0.03) for x,y in DROP)
G['lakes']=[l for l in G['lakes'] if not bad(l)]; print('озёра',n0,'->',len(G['lakes']))
# Ладога: северная часть — Natural Earth, южнее 60,30° — контур «Блокады»
W=json.load(open('water.json')); LAD=next(l for l in G['lakes'] if 29.5<bb(l[0])[0]<30.2 and bb(l[0])[1]>32.5); G['lakes'].remove(LAD)
G['lakes']=[l for l in G['lakes'] if not (30.8<bb(l[0])[0]<33 and 59.8<bb(l[0])[2]<60.6)]
G['lakes'].append([cut(LAD[0],(20,40,60.296,65)),cut([list(p) for p in W['ladoga'][0]],(20,40,50,60.30))]+[[list(p) for p in r] for r in W['ladoga'][1:]])
F=[f for a in sys.argv[1:] for f in json.load(open(a))['features']]
MAIN={'Dnipro':'Dnepr','Dnepr':'Dnepr','Daugava':'Dvina','Desna':'Desna','Volga':'Volga','Oka':'Oka','Byarezina':'Berezina','Neman':'Neman','Nemunas':'Neman','Zakhidnyy Buh':'Bug','Bug':'Bug','Prypyat':'Pripyat','Pripyat':'Pripyat','Don':'Don','Wisła':'Wisla','Vistula':'Wisla','Svir':'Svir',"Svir'":'Svir','Volkhov':'Volkhov','Velikaya':'Velikaya','Narva':'Narva','Neva':'Neva','Dnieper':'Dnepr','W. Dvina':'Dvina','Western Dvina':'Dvina'}
G['rivers']=[r for r in G['rivers'] if (r['n'] or '') not in MAIN and (r['n'] or '') not in ('Luga','Shelon','Shelon`')]
seen={}
for f in F:
    nm0=f['properties'].get('name') or ''; nm=MAIN.get(nm0)
    if nm0: seen[nm0]=1
    if not nm or not f['geometry'] or nm in ('Volkhov','Neva','Narva'): continue
    g=f['geometry']
    for ln in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):
        cur=[]
        for p in ln+[None]:
            ok=p is not None and 2.5<=p[0]<=50.4 and 45.5<=p[1]<=66.9 and not (nm=='Velikaya' and p[1]>57.055) and not (nm=='Dvina' and 26.0<p[0]<27.30 and p[1]<56.15)
            if ok: cur.append([round(p[0],3),round(p[1],3)])
            elif cur:
                if len(cur)>1: G['rivers'].append({'n':nm+'_','p':cur})
                cur=[]
# русла внутри озёр не нужны (Нева и Волхов через Ладогу, Великая через Чудское)
def inl(p): return any(pip(p,l[0]) for l in BIGL)
def pip(p,r):
    c=False
    for i in range(len(r)):
        a,b=r[i-1],r[i]
        if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
BIGL=[l for l in G['lakes'] if (lambda b:(b[1]-b[0])*(b[3]-b[2])>0.5)(bb(l[0]))]; out=[]
for r in G['rivers']:
    cur=[]
    for p in r['p']+[None]:
        if p is not None and not inl(p): cur.append(p)
        else:
            if len(cur)>1: out.append({'n':r['n'],'p':cur})
            cur=[]
G['rivers']=out
json.dump(G,open('../../src/geodata.json','w'),separators=(',',':'),ensure_ascii=False); print('реки',len(G['rivers']),sorted({r['n'] for r in G['rivers'] if (r['n'] or '').endswith('_')}))
