# болота и реки из высот z12: лес на SRTM «шершавый» и на 8–15 м выше, открытые болота — ровные низкие пятна
#   python3 scripts/prep/swamp.py  → public/bog.png (альфа-маска, box_bog.json), src/usriv.json (Кересть, Полисть — путь по дну долины)
import sys, os, json, heapq, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageFilter
from lngeo import *
D=os.environ.get('LNDATA','/tmp/claude-0/s/165051780729/scratchpad/lndata')+'/z12b'; HERE=os.path.dirname(os.path.abspath(__file__)); Z=12
lo0,lo1,la0,la1=30.45,31.95,58.60,59.42
x0,y1=tile_xy(lo0,la0,Z); x1,y0=tile_xy(lo1,la1,Z); X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1)
m=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),np.float32)
for x in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        a=np.array(Image.open(f'{D}/t_{x}_{y}.png').convert('RGB'),np.float32); m[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
m=np.maximum(m,5)
def box(a,r):   # среднее в квадрате (2r+1)
    P=np.pad(a.astype(np.float64),r+1,mode='edge').cumsum(0).cumsum(1); n=2*r+1; H,W=a.shape
    return ((P[n:n+H,n:n+W]-P[:H,n:n+W]-P[n:n+H,:W]+P[:H,:W])/(n*n)).astype(np.float32)
def pick(lo,la): X,Y=tile_xy(lo,la,Z); return int((X-X0)*256),int((Y-Y0)*256)
f=2; g=m[:m.shape[0]//f*f,:m.shape[1]//f*f].reshape(m.shape[0]//f,f,-1,f).mean((1,3))   # ≈40 м на точку
mu=box(g,3); sd=np.sqrt(np.maximum(box(g*g,3)-mu*mu,0)); trend=box(g,70)
b=((sd<1.15)&(mu<trend-2.0)).astype(np.float32)
b=(box(b,5)>0.72).astype(np.float32); b=(box(b,9)>0.42).astype(np.float32)    # только большие пятна
# в систему карты
bx,by=proj(lo0+0.02,la1-0.01); ex,ey=proj(lo1-0.02,la0+0.01); R=9; OW,OH=int((ex-bx)*R),int((ey-by)*R)
xs=bx+(np.arange(OW)+.5)/R; ys=by+(np.arange(OH)+.5)/R
px=((CLON+np.degrees((xs-MAP_W/2)/KS)+180)/360*2**Z-X0)*256/f; mm=mer(CLAT)-(ys-MAP_H/2)/KS; py=((1-mm/math.pi)/2*2**Z-Y0)*256/f
A=b[np.clip(py.astype(int),0,b.shape[0]-1)][:,np.clip(px.astype(int),0,b.shape[1]-1)]
im=Image.fromarray((A*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.2)); im=im.point(lambda v:max(0,min(255,int((v-70)*2.0))))
yy=np.minimum(np.arange(OH),OH-1-np.arange(OH))[:,None]; xx=np.minimum(np.arange(OW),OW-1-np.arange(OW))[None,:]; ramp=np.clip(np.minimum(yy,xx)/60.,0,1)
al=(np.asarray(im,np.float32)*ramp).astype(np.uint8); rgb=np.zeros((OH,OW,4),np.uint8); rgb[...,0]=74; rgb[...,1]=150; rgb[...,2]=226; rgb[...,3]=al
Image.fromarray(rgb).save(HERE+'/../../public/bog.png',optimize=True); json.dump({'x':bx,'y':by,'w':OW/R,'h':OH/R},open(HERE+'/box_bog.json','w')); print('bog',OW,OH,float((al>60).mean()),{'x':bx,'y':by,'w':OW/R,'h':OH/R})
# реки: путь наименьшей высоты
gs=box(g,1); H,W=gs.shape; low=gs-box(g,25)
def river(pts):
    out=[]
    for A,B in zip(pts,pts[1:]):
        ax,ay=[v//f for v in pick(*A)]; cx,cy=[v//f for v in pick(*B)]
        r=5
        def snap(x,y): w=low[y-r:y+r+1,x-r:x+r+1]; i=int(w.argmin()); return x-r+i%(2*r+1),y-r+i//(2*r+1)
        if not out: ax,ay=snap(ax,ay)
        else: ax,ay=out[-1]
        cx,cy=snap(cx,cy); pad=90; xa,xb=max(0,min(ax,cx)-pad),min(W,max(ax,cx)+pad); ya,yb=max(0,min(ay,cy)-pad),min(H,max(ay,cy)+pad)
        C=np.exp(np.clip(low[ya:yb,xa:xb],-12,12)/3.0)+0.03; h,w=C.shape; dist=np.full((h,w),1e18); prev={}; s=(ay-ya,ax-xa); t=(cy-ya,cx-xa); dist[s]=0; q=[(0,s)]
        while q:
            d,u=heapq.heappop(q)
            if u==t: break
            if d>dist[u]: continue
            for dy in (-1,0,1):
                for dx in (-1,0,1):
                    v=(u[0]+dy,u[1]+dx)
                    if (dy or dx) and 0<=v[0]<h and 0<=v[1]<w:
                        nd=d+C[v]*(1.414 if dy and dx else 1)
                        if nd<dist[v]: dist[v]=nd; prev[v]=u; heapq.heappush(q,(nd,v))
        p=[t]
        while p[-1]!=s: p.append(prev[p[-1]])
        out+=[(x+xa,y+ya) for y,x in p[::-1]]
    P=np.array(out,float)
    for _ in range(3): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    P=P[::3]
    return [[round((x*f/256+X0)/2**Z*360-180,5),round(math.degrees(math.atan(math.sinh(math.pi*(1-2*(y*f/256+Y0)/2**Z)))),5)] for x,y in P]
def at(u,v): n=2**Z; return ((u*2*2/256/2+X0b)/n*360-180, math.degrees(math.atan(math.sinh(math.pi*(1-2*(v*2*2/256/2+Y0b)/n)))))
X0b,Y0b=int(tile_xy(30.70,59.20,Z)[0]),int(tile_xy(30.70,59.20,Z)[1])
im=lambda u,v: at(u,v)      # точки, снятые с просмотровой картинки dem.jpg (половинный масштаб)
K=[im(748,1335),im(772,1180),im(830,1090),im(880,940),im(960,735),im(985,560),im(1100,440),im(1240,310),im(1370,235),im(1450,285),im(1560,280),im(1640,270)]
P=[im(1100,980),im(1183,665),im(1265,600),im(1330,470),im(1430,425),im(1540,425)]
rv={'kerest':river(K),'polist':river(P)}
json.dump(rv,open(HERE+'/../../src/usriv.json','w')); print({k:(len(v),v[0],v[-1]) for k,v in rv.items()})
