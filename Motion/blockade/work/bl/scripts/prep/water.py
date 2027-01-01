# берега и реки из рельефа z11: залив (высота ≤0), Ладога (связная низина), Нева и Волхов (путь по дну долины)
import sys,os,math,json,heapq,numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lngeo import *
M=np.load('/tmp/claude-0/s/165051780729/scratchpad/lndata/z11.npy'); X0,Y0=1184,589; H,Wd=M.shape
G=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/../../src/geodata.json')) if 'coast' not in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/../../src/geodata.json')) else None
def px(lo,la): x,y=tile_xy(lo,la,11); return ((x-X0)*256,(y-Y0)*256)
def ll(x,y):
    n=2**11; xx=x/256+X0; yy=y/256+Y0
    return (xx/n*360-180, math.degrees(math.atan(math.sinh(math.pi*(1-2*yy/n)))))
def mn(a): return np.minimum.reduce([a,np.roll(a,1,0),np.roll(a,-1,0),np.roll(a,1,1),np.roll(a,-1,1)])
def mx(a): return np.maximum.reduce([a,np.roll(a,1,0),np.roll(a,-1,0),np.roll(a,1,1),np.roll(a,-1,1)])
def opn(a,k):
    for _ in range(k): a=mn(a)
    for _ in range(k): a=mx(a)
    return a
def flood(mask,seed):
    # связная область: PIL floodfill быстрее питона
    im=Image.fromarray((mask*255).astype(np.uint8),'L').copy(); ImageDraw.floodfill(im,(int(seed[0]),int(seed[1])),128); return np.asarray(im)==128
def trace(mask):
    # контуры по границам пикселей (внешние и дыры), узлы — углы пикселей
    m=np.pad(mask.astype(np.int8),1); nxt={}
    ys,xs=np.nonzero(m[1:,:]!=m[:-1,:])
    for y,x in zip(ys.tolist(),xs.tolist()):
        a=(x,y+1); b=(x+1,y+1)
        (nxt.setdefault(a,[]).append(b) if m[y+1,x] else nxt.setdefault(b,[]).append(a))
    ys,xs=np.nonzero(m[:,1:]!=m[:,:-1])
    for y,x in zip(ys.tolist(),xs.tolist()):
        a=(x+1,y); b=(x+1,y+1)
        (nxt.setdefault(a,[]).append(b) if m[y,x] else nxt.setdefault(b,[]).append(a))
    out=[]
    while nxt:
        s=next(iter(nxt)); r=[s]; c=s
        while True:
            l=nxt[c]; n=l.pop()
            if not l: del nxt[c]
            if n==s: break
            r.append(n); c=n
        out.append([(x-1,y-1) for x,y in r])
    return out
def dp(P,eps):
    if len(P)<4: return P
    keep=np.zeros(len(P),bool); keep[0]=keep[-1]=True; st=[(0,len(P)-1)]; A=np.array(P,float)
    while st:
        a,b=st.pop()
        if b<=a+1: continue
        d=A[b]-A[a]; L=math.hypot(*d); q=A[a+1:b]-A[a]
        dist=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/L if L>0 else np.hypot(q[:,0],q[:,1])
        k=int(dist.argmax())
        if dist[k]>eps: keep[a+1+k]=True; st+=[(a,a+1+k),(a+1+k,b)]
    return [P[i] for i in np.nonzero(keep)[0]]
def simp(r,eps):
    k=len(r)//2; a=dp(r[:k+1],eps); b=dp(r[k:]+[r[0]],eps); return a[:-1]+b[:-1]
def smooth(r):
    A=np.array(r,float); return ((np.roll(A,1,0)+2*A+np.roll(A,-1,0))/4).tolist()
out={}
# ── залив ── окно 28.6–30.55 × 59.55–60.3; в «порченой» плитке восточнее 30.0 и севернее 59.98 — берег из Natural Earth
sea=M<=0.3
ne=Image.new('L',(Wd,H),0); d=ImageDraw.Draw(ne)
for p in G['countries']['L'] if G else []:
    d.polygon([px(*q) for q in p[0]],fill=255)
ne=np.asarray(ne)>0
a=px(29.955,60.30); b=px(30.6,59.94)
win=np.zeros_like(sea); win[int(a[1]):int(b[1]),int(a[0]):int(b[0])]=True
sea=np.where(win,sea|~ne,sea)
q0=px(29.93,60.013); q1=px(30.04,59.972); sea[int(q0[1]):int(q1[1]),int(q0[0]):int(q1[0])]=True
land=~sea; land=opn(land,5)                 # дамба и фарватеры — современные, убираем
x0,y0=map(int,px(28.62,60.30)); x1,y1=map(int,px(30.55,59.60))
L=land[y0:y1,x0:x1].copy(); s=~L; s=flood(s,(px(29.4,60.05)[0]-x0,px(29.4,60.05)[1]-y0)); L=~s
rings=[]
for r in trace(s):
    if len(r)<60: continue
    q=smooth(simp(r,1.2)); rings.append([ll(x+x0,y+y0) for x,y in q])
rings.sort(key=len,reverse=True); out['gulf']=[r for r in rings if len(r)>30][:3]
print('залив',[len(r) for r in rings[:12]])
# ── Ладога ──
m=(M<4.7); m[int(px(31,59.962)[1])-2:int(px(31,59.962)[1])+2]|=False
yb=int(px(31.05,59.80)[1]); y0,x0=0,int(px(30.6,60)[0]); x1=int(px(33.4,60)[0])
m[:, int(px(30.6,60)[0]):int(px(30.8915,60)[0])]&=False
xe=int(px(31.62,60)[0]); nl=Image.new('L',(Wd,H),0); d2=ImageDraw.Draw(nl)      # восточнее — плитки с чужим уровнем, берег из Natural Earth
for l in (G['lakes'] if G else []):
    if 29.5<min(q[0] for q in l[0])<30.2 and max(q[0] for q in l[0])>32.5: d2.polygon([px(*q) for q in l[0]],fill=255)
m[:,xe:]|=np.asarray(nl)[:,xe:]>0
sub=m[y0:yb,x0:x1]
row=np.abs(np.arange(yb)-0); 
for _ in range(3): sub=mx(sub)              # шов плиток поперёк озера
for _ in range(3): sub=mn(sub)
sub=opn(sub,1); fl=flood(sub,(px(31.4,60.2)[0]-x0,px(31.4,60.2)[1]))
rs=[]
for r in trace(fl):
    if len(r)<80: continue
    rs.append([ll(x+x0,y) for x,y in smooth(simp(r,1.2))])
rs.sort(key=len,reverse=True); out['ladoga']=rs[:10]; print('Ладога',[len(r) for r in rs[:10]], [min(p[1] for p in rs[0]),max(p[1] for p in rs[0])])
# ── реки: путь по дну долины ──
def river(way,win=40,k=25,base=2):
    P=[px(*w) for w in way]; res=[]
    for A,B in zip(P,P[1:]):
        xa,xb=min(A[0],B[0])-90,max(A[0],B[0])+90; ya,yb=min(A[1],B[1])-90,max(A[1],B[1])+90
        xa,ya=int(max(0,xa)),int(max(0,ya)); xb,yb=int(min(Wd-1,xb)),int(min(H-1,yb))
        E=M[ya:yb,xa:xb]; E=(E+np.roll(E,1,0)+np.roll(E,-1,0)+np.roll(E,1,1)+np.roll(E,-1,1))/5
        lo=np.asarray(Image.fromarray(E).resize((max(2,(xb-xa)//4),max(2,(yb-ya)//4)),Image.BOX))
        z=lo.copy()
        for _ in range(win//4): z=mn(z)
        z=np.asarray(Image.fromarray(z).resize((xb-xa,yb-ya),Image.BILINEAR))
        C=1+k*np.clip(E-z,0,6)/base
        h,w=C.shape; D=np.full((h,w),1e18); pr=np.full((h,w),-1,np.int64)
        s=(int(A[1])-ya,int(A[0])-xa); g=(int(B[1])-ya,int(B[0])-xa); D[s]=0; q=[(0.0,s)]
        C=C.tolist(); Dl=D.tolist(); prl=pr.tolist()
        while q:
            c,(y,x)=heapq.heappop(q)
            if (y,x)==g: break
            if c>Dl[y][x]: continue
            for dy,dx,w_ in ((1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.414),(1,-1,1.414),(-1,1,1.414),(-1,-1,1.414)):
                yy,xx=y+dy,x+dx
                if 0<=yy<h and 0<=xx<w:
                    n=c+C[yy][xx]*w_
                    if n<Dl[yy][xx]: Dl[yy][xx]=n; prl[yy][xx]=y*w+x; heapq.heappush(q,(n,(yy,xx)))
        path=[g]
        while path[-1]!=s: v=prl[path[-1][0]][path[-1][1]]; path.append((v//w,v%w))
        path=path[::-1]; res+=[(x+xa,y+ya) for y,x in (path if not res else path[1:])]
    A=np.array(res,float); K=9; ker=np.ones(K)/K
    if len(A)>K: 
        B=np.stack([np.convolve(np.pad(A[:,i],(K//2,K//2),'edge'),ker,'valid') for i in (0,1)],1); B[0]=A[0]; B[-1]=A[-1]; A=B
    return [ll(x,y) for x,y in dp([tuple(p) for p in A],0.8)]
out['volkhov']=river([(31.2767, 58.4704),(31.3042, 58.5009),(31.3522, 58.5797),(31.4312, 58.6226),(31.4827, 58.7048),(31.5582, 58.7867),(31.68,58.95),(31.83,59.13),(31.93,59.25),(32.04,59.45),(32.12,59.65),(32.32,59.91),(32.33,60.10)])
out['neva2']=river([(30.876,59.8148),(30.84,59.805),(30.62,59.805),(30.50,59.84),(30.44,59.88),(30.395,59.92),(30.398,59.944),(30.372,59.951),(30.335,59.95),(30.305,59.942),(30.27,59.932),(30.225,59.922)])
print('Волхов',len(out['volkhov']),'Нева',len(out['neva2']))
json.dump(out,open(os.path.dirname(os.path.abspath(__file__))+'/water.json','w'))
im=Image.fromarray(np.clip(M*3+40,0,255).astype(np.uint8),'L').convert('RGB'); d=ImageDraw.Draw(im)
for r in out['gulf']: d.line([px(*p) for p in r+[r[0]]],fill=(80,150,255),width=5)
for r in out['ladoga']: d.line([px(*p) for p in r+[r[0]]],fill=(255,200,40),width=5)
for k in ('volkhov','neva2'): d.line([px(*p) for p in out[k]],fill=(255,70,70),width=6)
im.resize((Wd//5,H//5),Image.LANCZOS).save('/tmp/claude-0/s/165051780729/scratchpad/lb/water2.png')
a=px(29.3,60.2); b=px(31.6,59.65); im.crop((int(a[0]),int(a[1]),int(b[0]),int(b[1]))).resize((1750,int(1750*(b[1]-a[1])/(b[0]-a[0]))),Image.LANCZOS).save('/tmp/claude-0/s/165051780729/scratchpad/lb/water3.png')
