# контуры карты из высот Terrarium: суша (z9), водохранилища (z12), реки Natural Earth, дороги — путь наименьшего уклона (A*)
import math, json, sys, os, heapq, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chgeo import *
SC='/tmp/claude-0/s/165051780729/scratchpad/'
D=SC+'chdata'
HERE=os.path.dirname(os.path.abspath(__file__))
def mosaic(z,lo0,lo1,la0,la1):
    x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
    X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1)
    m=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),np.float32)
    for x in range(X0,X1+1):
        for y in range(Y0,Y1+1):
            a=np.array(Image.open(f'{D}/z{z}/t_{x}_{y}.png').convert('RGB'),np.float32); m[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return m,X0*256,Y0*256
def px2map(px,py,z):   # глобальный пиксель → единицы карты
    n=2**z*256; lon=px/n*360-180; m=math.pi*(1-2*py/n)
    return (MAP_W/2+KS*math.radians(lon-CLON), MAP_H/2-KS*(m-mer(CLAT)))
def px2ll(px,py,z):
    n=2**z*256; return (px/n*360-180, math.degrees(math.atan(math.sinh(math.pi*(1-2*py/n)))))
def label(mask):   # связные области (4-соседство) — заливка по строкам, union-find
    H,W=mask.shape; lab=np.zeros((H,W),np.int32); par=[0]
    def find(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    prev=[]
    for y in range(H):
        r=mask[y]; d=np.diff(np.concatenate(([0],r.astype(np.int8),[0]))); s=np.where(d==1)[0]; e=np.where(d==-1)[0]; cur=[]
        k=0
        for a,b in zip(s,e):
            L=0
            while k<len(prev) and prev[k][1]<=a: k+=1
            j=k
            while j<len(prev) and prev[j][0]<b:
                q=find(prev[j][2])
                if L==0: L=q
                elif q!=L: par[max(L,q)]=min(L,q); L=min(L,q)
                j+=1
            if L==0: par.append(len(par)); L=len(par)-1
            lab[y,a:b]=L; cur.append((a,b,L))
        prev=cur
    rt=np.array([find(i) for i in range(len(par))]); return rt[lab]
def contours(mask):   # все замкнутые контуры границы маски (по рёбрам пикселей), суша слева
    m=np.pad(mask.astype(np.int8),1); H,W=m.shape
    nxt={}
    ys,xs=np.where((m[:-1,:]==0)&(m[1:,:]==1))   # верхняя грань: слева направо
    for y,x in zip(ys,xs): nxt.setdefault((x,y+1),[]).append((x+1,y+1))
    ys,xs=np.where((m[:-1,:]==1)&(m[1:,:]==0))
    for y,x in zip(ys,xs): nxt.setdefault((x+1,y+1),[]).append((x,y+1))
    ys,xs=np.where((m[:,:-1]==1)&(m[:,1:]==0))   # правая грань: вниз
    for y,x in zip(ys,xs): nxt.setdefault((x+1,y),[]).append((x+1,y+1))
    ys,xs=np.where((m[:,:-1]==0)&(m[:,1:]==1))
    for y,x in zip(ys,xs): nxt.setdefault((x+1,y+1),[]).append((x+1,y))
    out=[]
    while nxt:
        st=next(iter(nxt)); p=st; ring=[]
        while True:
            L=nxt[p]; q=L.pop()
            if not L: del nxt[p]
            ring.append((p[0]-1,p[1]-1)); p=q
            if p==st: break
        out.append(ring)
    return out
def smooth(R,k=2):
    P=np.array(R,float)
    for _ in range(k): P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
    return P
def dp(P,tol):   # Дуглас — Пекер без рекурсии
    P=np.asarray(P); n=len(P); keep=np.zeros(n,bool); keep[0]=keep[-1]=True; st=[(0,n-1)]
    while st:
        a,b=st.pop()
        if b<=a+1: continue
        d=P[b]-P[a]; L=math.hypot(*d); q=P[a+1:b]-P[a]
        e=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/L if L>1e-9 else np.hypot(q[:,0],q[:,1])
        i=int(e.argmax())
        if e[i]>tol: k=a+1+i; keep[k]=True; st+=[(a,k),(k,b)]
    return P[keep]
def ringsOf(mask,ox,oy,z,minarea,tol,sm=2):
    out=[]
    for r in contours(mask):
        P=np.array(r,float); A=abs(np.sum(P[:,0]*np.roll(P[:,1],-1)-P[:,1]*np.roll(P[:,0],-1)))/2
        if A<minarea: continue
        P=dp(np.vstack([smooth(P,sm),smooth(P,sm)[:1]]),tol)
        if len(P)>=4: out.append([[round(v,3) for v in px2map(x+ox,y+oy,z)] for x,y in P[:-1]])
    return out
def mn(a): return np.minimum.reduce([a,np.roll(a,1,0),np.roll(a,-1,0),np.roll(a,1,1),np.roll(a,-1,1)])
def mx(a): return np.maximum.reduce([a,np.roll(a,1,0),np.roll(a,-1,0),np.roll(a,1,1),np.roll(a,-1,1)])
def lakemask(m,ox,oy):   # зеркало 1951 м + мелководье до 1058 м (уровень 1950 года, почти до Хагару-ри)
    g=((m>1048)&(m<1059)).astype(np.int8)
    for _ in range(3): g=mx(g)
    for _ in range(4): g=mn(g)
    for _ in range(2): g=mx(g)
    L=label(g>0); x,y=tile_xy(127.228,40.53,12); k=L[int(y*256-oy),int(x*256-ox)]; M=L==k
    yy=np.arange(m.shape[0])[:,None]; M&=(yy+oy)>tile_xy(127.2,40.572,12)[1]*256   # севернее — уже плотина и русло
    return M
