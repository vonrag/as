# данные карты «Ленд-лиз»: страны Natural Earth 10m, окно −100…300° (часть −180…−60 повторяется со сдвигом +360),
# упрощение Дугласа — Пекера в единицах карты; группы: суша, союзники (отправители), ось и оккупированные, СССР
import json, math, os, numpy as np
from llgeo import proj, LAT0, LAT1
D='/tmp/claude-0/s/165051780729/scratchpad/mosdata'
TOL=0.07    # единиц карты (≈0,5 px при увеличении 7)
def clip(pts, inside, inter):
    out=[]
    for i in range(len(pts)):
        a=pts[i-1]; b=pts[i]; ia,ib=inside(a),inside(b)
        if ib:
            if not ia: out.append(inter(a,b))
            out.append(b)
        elif ia: out.append(inter(a,b))
    return out
def clip_box(ring, lo0, la0, lo1, la1):
    pts=[tuple(p[:2]) for p in ring]
    if pts and pts[0]==pts[-1]: pts=pts[:-1]
    ix=lambda xc:(lambda a,b:(xc, a[1]+(b[1]-a[1])*(xc-a[0])/(b[0]-a[0])))
    iy=lambda yc:(lambda a,b:(a[0]+(b[0]-a[0])*(yc-a[1])/(b[1]-a[1]), yc))
    for ins,it in ((lambda p:p[0]>=lo0,ix(lo0)),(lambda p:p[0]<=lo1,ix(lo1)),(lambda p:p[1]>=la0,iy(la0)),(lambda p:p[1]<=la1,iy(la1))):
        if not pts: break
        pts=clip(pts,ins,it)
    return pts
def dp(P, tol):
    n=len(P)
    if n<4: return list(range(n))
    keep=np.zeros(n,bool); keep[0]=keep[-1]=True; st=[(0,n-1)]
    while st:
        i,j=st.pop()
        if j<=i+1: continue
        a=P[i]; b=P[j]; seg=P[i+1:j]; d=b-a; L=math.hypot(*d)
        dist=np.abs(d[0]*(seg[:,1]-a[1])-d[1]*(seg[:,0]-a[0]))/L if L>1e-12 else np.hypot(*(seg-a).T)
        k=int(np.argmax(dist))
        if dist[k]>tol: m=i+1+k; keep[m]=True; st+= [(i,m),(m,j)]
    return list(np.nonzero(keep)[0])
def simp(ring):
    if len(ring)<4: return None
    P=np.array([proj(lo,la) for lo,la in ring])
    # замкнутое кольцо: делим на две половины по самой дальней от начала точке
    far=int(np.argmax(np.hypot(*(P-P[0]).T)))
    idx=dp(P[:far+1],TOL)+[far+k for k in dp(np.vstack([P[far:],P[:1]]),TOL)][1:-1]
    r=[[round(ring[k][0],3),round(ring[k][1],3)] for k in idx]
    xs=P[idx,0]; ys=P[idx,1]
    if len(r)<3 or (xs.max()-xs.min())*(ys.max()-ys.min())<0.02: return None   # крошечные острова
    return r
def parts(g):
    polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    out=[]
    for poly in polys:
        for side in (0,1):
            rings=[]
            for k,r in enumerate(poly):
                if side==0: c=clip_box(r,-100,LAT0-1,180,LAT1+1)
                else: c=[(x+360,y) for x,y in clip_box(r,-180,LAT0-1,-60,LAT1+1)]
                # перекрытие на 180°, чтобы на Чукотке не было шва
                c=[(179.97 if side==1 and abs(x-180)<1e-9 else 180.03 if side==0 and abs(x-180)<1e-9 else x, y) for x,y in c]
                s=simp(c) if len(c)>=4 else None
                if s: rings.append(s)
                elif k==0: break
            if rings: out.append(rings)
    return out
SOV={'RUS','UKR','MDA','GEO','BLR','ARM','AZE','LTU','LVA','EST','KAZ','UZB','TKM','KGZ','TJK'}
ALLY={'USA','GBR','CAN'}
AXIS={'DEU','ITA','JPN','AUT','CZE','SVK','POL','FRA','BEL','NLD','LUX','DNK','NOR','HUN','ROU','BGR','HRV','SRB','BIH','MNE','MKD','SVN','KOS',
      'ALB','GRC','FIN','KOR','PRK','TWN','LBY','PHL','IDN','MYS','SGP','MMR','THA','VNM','LAO','KHM','BRN','TLS'}
C=json.load(open(D+'/ne_10m_admin_0_countries.geojson'))
G={'N':[],'A':[],'X':[],'U':[]}   # N — нейтральные и прочие; суша = все группы вместе
for f in C['features']:
    a3=f['properties']['ADM0_A3']
    if a3=='ATA': continue
    ps=parts(f['geometry'])
    if a3 in SOV: G['U']+=ps
    elif a3 in ALLY: G['A']+=ps
    elif a3 in AXIS: G['X']+=ps
    else: G['N']+=ps
lakes=[]
for f in json.load(open(D+'/ne_10m_lakes.geojson'))['features']:
    if not f['geometry'] or (f['properties'].get('scalerank') or 9)>1: continue
    lakes+=parts(f['geometry'])
for k,v in G.items(): print(k,len(v),sum(len(r) for p in v for r in p))
print('lakes',len(lakes),sum(len(r) for p in lakes for r in p))
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/geodata.json')
json.dump({'countries':G,'lakes':lakes,'rivers':[]},open(out,'w'),separators=(',',':'))
print(round(os.path.getsize(out)/1e6,2),'MB')
