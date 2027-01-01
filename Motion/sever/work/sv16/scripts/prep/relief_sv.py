# светотень (overlay) для карты «Север»: обзор z7, пояса z9, рубежи z10, крупные планы z11–z12. Каждый слой — добавка к своему родителю.
import math, json, sys, os, re, numpy as np
from PIL import Image, ImageFilter, ImageDraw
from svgeo import *
D=os.environ.get('SVDATA','/tmp/claude-0/s/165051780729/scratchpad/sevdata')
OUT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../public'))
def load_mosaic(z,lon0,lon1,lat0,lat1):
    x0,y1=tile_xy(lon0,lat0,z); x1,y0=tile_xy(lon1,lat1,z); X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1)
    mos=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),dtype=np.float32)
    for x in range(X0,X1+1):
        for y in range(Y0,Y1+1):
            a=np.array(Image.open(f'{D}/z{z}/t_{x}_{y}.png').convert('RGB'),dtype=np.float32)
            mos[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return mos,X0,Y0
def sample(name,z,box,R,lonr,latr):
    bx,by,bw,bh=box; OW,OH=int(round(bw*R)),int(round(bh*R)); mos,X0,Y0=load_mosaic(z,*lonr,*latr); N=2**z*256
    E=np.empty((OH,OW),dtype=np.float32); xs=bx+(np.arange(OW)+0.5)/R; pxu=(CLON+np.degrees((xs-MAP_W/2)/KS)+180)/360*N-X0*256
    for y0 in range(0,OH,300):
        y1=min(OH,y0+300); ys=by+(np.arange(y0,y1)+0.5)/R; m=mer(CLAT)-(ys-MAP_H/2)/KS; pyv=(1-m/math.pi)/2*N-Y0*256
        px=np.clip(pxu,0,mos.shape[1]-1.001)[None,:]; py=np.clip(pyv,0,mos.shape[0]-1.001)[:,None]
        xx=np.floor(px).astype(np.int32); yy=np.floor(py).astype(np.int32); fx=(px-xx).astype(np.float32); fy=(py-yy).astype(np.float32)
        xx=np.broadcast_to(xx,(y1-y0,OW)); yy=np.broadcast_to(yy,(y1-y0,OW))
        E[y0:y1]=mos[yy,xx]*(1-fx)*(1-fy)+mos[yy,xx+1]*fx*(1-fy)+mos[yy+1,xx]*(1-fx)*fy+mos[yy+1,xx+1]*fx*fy
    print(name,OW,OH,round(float(E.min())),round(float(E.max())),flush=True); return E
def shade(E,box,R,ZF,td,ta,blur):
    bx,by,bw,bh=box; OH,OW=E.shape; Eb=np.maximum(E,0)
    for _ in range(blur): Eb=(Eb+np.roll(Eb,1,0)+np.roll(Eb,-1,0)+np.roll(Eb,1,1)+np.roll(Eb,-1,1))/5
    ysr=by+(np.arange(OH)+0.5)/R; latrow=np.arctan(np.sinh(mer(CLAT)-(ysr-MAP_H/2)/KS)); mpp=(6371008.0*np.cos(latrow)/(KS*R)).astype(np.float32)[:,None]
    dzdy,dzdx=np.gradient(Eb); dzdy/=mpp; dzdx/=mpp; slope=np.arctan(ZF*np.hypot(dzdx,dzdy)); aspect=np.arctan2(-dzdx,dzdy); az=math.radians(315); alt=math.radians(42)
    hs=np.cos(alt)*np.cos(slope)+np.sin(alt)*np.sin(slope)*np.cos(az-aspect); return np.clip(0.5+(hs-np.cos(alt))*1.8+np.clip(Eb/td,0,1)*ta,0,1).astype(np.float32)
def boxof(lo0,lo1,la0,la1): x0,y0=proj(lo0,la1); x1,y1=proj(lo1,la0); return (x0,y0,x1-x0,y1-y0)
WT=[]   # веса уже готовых соседей: в местах, где окна перекрываются, рельеф не складывается дважды
def detail(F,G,out,fe,B=None,R=1,grp=0):
    OH,OW=F.shape; Gi=np.asarray(Image.fromarray((G*255).astype(np.uint8),'L').resize((OW,OH),Image.BICUBIC),dtype=np.float32)/255
    yy=np.minimum(np.arange(OH),OH-1-np.arange(OH))[:,None]; xx=np.minimum(np.arange(OW),OW-1-np.arange(OW))[None,:]; r=np.clip(np.minimum(yy,xx)/float(fe),0,1); r=r*r*(3-2*r)
    for g,Bq,Rq,rq in WT:
        if g!=grp: continue
        xs=(B[0]+(np.arange(OW)+.5)/R-Bq[0])*Rq; ys=(B[1]+(np.arange(OH)+.5)/R-Bq[1])*Rq; ix=np.clip(xs.astype(int),0,rq.shape[1]-1); iy=np.clip(ys.astype(int),0,rq.shape[0]-1)
        m=((xs>=0)&(xs<rq.shape[1]))[None,:]&((ys>=0)&(ys<rq.shape[0]))[:,None]; r=r*(1-np.where(m,rq[np.ix_(iy,ix)],0))
    WT.append((grp,B,R,r.astype(np.float32)))
    Image.fromarray((np.clip(0.5+(F-Gi)*r,0,1)*255).astype(np.uint8),'L').save(out,quality=86); print(out.split('/')[-1],(OW,OH),flush=True)
# --- лечение: вода ровная, прямые швы между источниками высот закрыты соседней фактурой, грубость пятен выровнена
LJ=json.load(open(os.environ.get('LANDJSON','/tmp/claude-0/s/165051780729/scratchpad/land.json')))
RINGS=[np.array([float(v) for v in re.findall(r'-?[\d.]+(?:e-?\d+)?',q)],dtype=np.float32).reshape(-1,2) for q in LJ['land'].split('Z') if q.count(',')>2]
AREA=[float(np.sum(r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1])) for r in RINGS]; SGN=np.sign(max(AREA,key=abs)); RINGS=[r for _,r in sorted(zip([0 if a*SGN>0 else 1 for a in AREA],RINGS),key=lambda q:q[0])]; NLAND=sum(a*SGN>0 for a in AREA); print('колец суши',NLAND,'воды',len(RINGS)-NLAND)
def landmask(B,R,shape):
    OH,OW=shape; M=np.zeros(shape,bool)
    for i,r in enumerate(RINGS):
        x=(r[:,0]-B[0])*R; y=(r[:,1]-B[1])*R; x0,x1=max(0,int(x.min())-1),min(OW,int(x.max())+2); y0,y1=max(0,int(y.min())-1),min(OH,int(y.max())+2)
        if x1<=x0 or y1<=y0: continue
        im=Image.new('1',(x1-x0,y1-y0)); ImageDraw.Draw(im).polygon([(float(a)-x0,float(b)-y0) for a,b in zip(x,y)],fill=1); a=np.array(im); M[y0:y1,x0:x1]=(M[y0:y1,x0:x1]|a) if i<NLAND else (M[y0:y1,x0:x1]&~a)
    return np.asarray(Image.fromarray((M*255).astype(np.uint8),'L').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.4)),dtype=np.float32)/255
LEB=boxof(*BOX['le'][:4]); LER=26/1.1221
L60=proj(30,60)[1]
def le(*p): return [(LEB[0]+x/LER,LEB[1]+y/LER) for x,y in p]
SEAM=[le((20,137),(98,166),(108,297),(10,300)),le((635,15),(575,75),(490,250)),
 le((683,500),(680,560),(683,680),(740,688),(1005,692),(1050,712),(1057,795),(1020,875),(885,995),(780,992),(780,1415),(1050,1388),(1055,1680)),
 le((1441,1680),(1441,672),(1695,682),(1697,655),(1870,655),(1800,375),(1775,265),(1712,5))]
def heal(F,B,R,w,seams):
    OH,OW=F.shape; n=0
    for pl in seams:
        for (ax,ay),(bx,by) in zip(pl,pl[1:]):
            a=np.array([(ax-B[0])*R,(ay-B[1])*R]); b=np.array([(bx-B[0])*R,(by-B[1])*R]); L=np.hypot(*(b-a))
            if L<2 or max(a[0],b[0])<-20 or min(a[0],b[0])>OW+20 or max(a[1],b[1])<-20 or min(a[1],b[1])>OH+20: continue
            u=(b-a)/L; nn=np.array([-u[1],u[0]])
            # точное место шва: сдвигаем концы, пока под линией не окажется самая сильная полоса
            if R>=20 and L>20:
                tt=np.linspace(0,L,int(L/2)); best=(0,0,0); Q=abs(F-0.5)
                for i in range(-7,8):
                    for j in range(-7,8):
                        o=i+(j-i)*tt/L; x=a[0]+u[0]*tt+nn[0]*o; y=a[1]+u[1]*tt+nn[1]*o; ok=(x>1)&(x<OW-2)&(y>1)&(y<OH-2)
                        if ok.sum()<8: continue
                        v=float(Q[y[ok].astype(int),x[ok].astype(int)].mean())
                        if v>best[0]: best=(v,i,j)
                a=a+nn*best[1]; b=b+nn*best[2]; L=np.hypot(*(b-a)); u=(b-a)/L; nn=np.array([-u[1],u[0]])
            x0,x1=max(0,int(min(a[0],b[0])-2*w)),min(OW,int(max(a[0],b[0])+2*w)+1); y0,y1=max(0,int(min(a[1],b[1])-2*w)),min(OH,int(max(a[1],b[1])+2*w)+1)
            if x1<=x0 or y1<=y0: continue
            yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32); s=(xx-a[0])*u[0]+(yy-a[1])*u[1]; d=(xx-a[0])*nn[0]+(yy-a[1])*nn[1]; e=np.maximum(0,np.maximum(-s,s-L)); k=np.clip((w-np.hypot(d,e))/(0.45*w),0,1); k=k*k*(3-2*k)
            def at(o): return F[np.clip(yy+nn[1]*o,0,OH-1).astype(int),np.clip(xx+nn[0]*o,0,OW-1).astype(int)]
            m=np.clip((d/w+1)/2,0,1); src=at(-2.2*w)*(1-m)+at(2.2*w)*m; src=0.5+(src-0.5)*(1+0.35*(1-abs(2*m-1)))
            F[y0:y1,x0:x1]=F[y0:y1,x0:x1]*(1-k)+src*k; n+=1
    return F
def box(a,r):   # среднее по квадрату, края продолжены
    for ax in (0,1):
        q=np.pad(a,[(r+1,r) if i==ax else (0,0) for i in (0,1)],'edge').astype(np.float64).cumsum(ax); n=a.shape[ax]
        a=((q[2*r+1:2*r+1+n]-q[:n]) if ax==0 else (q[:,2*r+1:2*r+1+n]-q[:,:n])).astype(np.float32)/(2*r+1)
    return a
def even(F,rad,tgt,lo,hi):   # грубые и гладкие снимки приводим к одной силе рельефа
    f=8; OH,OW=F.shape; m=box(F,rad//2); d=F-m; v=np.asarray(Image.fromarray(d*d).resize((OW//f,OH//f),Image.BOX),dtype=np.float32); sd=np.sqrt(box(box(v,rad//f),rad//f)+1e-6); k=np.clip(tgt/sd,lo,hi); return m+d*np.asarray(Image.fromarray(k.astype(np.float32)).resize((OW,OH),Image.BILINEAR),dtype=np.float32)
def fix(nm,F,B,R):
    W=[(proj(23.5,60)[0],L60),(proj(40,60)[0],L60)]
    if nm in('le','lc'): F=heal(F,B,R,11 if nm=='le' else 18,SEAM)
    F=heal(F,B,R,6 if R<20 else 9,[W])
    if nm in('le','lc'): F=even(F,int(3.2*R),0.05,0.45,1.5)
    M=landmask(B,R,F.shape); return 0.5+(F-0.5)*M
P={}; boxes={}; BOV=boxof(*OV[:4]); R=2.5
E=sample('ov',OV[4],BOV,R,OV[:2],OV[2:4]); S=fix('ov',shade(E,BOV,R,8.0,300.0,0.12,3),BOV,R); Image.fromarray((S*255).astype(np.uint8),'L').save(OUT+'/relief_ov.jpg',quality=86); P['ov']=(S,BOV,R); boxes['ov']=dict(zip('xywh',BOV))
GRP={'ba':1,'ln':1,'lc':3}
for nm in ['ln','ba','le','lc','lg','so','tk','tl','hk','sa','ps','dv','rs','lp']:
    lo0,lo1,la0,la1,z,R,ZF,par=BOX[nm]
    B=boxof(lo0,lo1,la0,la1); E=sample(nm,z,B,R,(lo0,lo1),(la0,la1)); F=fix(nm,shade(E,B,R,ZF,250.0,0.09 if z>9 else 0.1,4 if z<12 else 5),B,R); F0,B0,R0=P[par]
    c=[int(round((B[0]-B0[0])*R0)),int(round((B[1]-B0[1])*R0)),int(round((B[0]+B[2]-B0[0])*R0)),int(round((B[1]+B[3]-B0[1])*R0))]
    fe=8*R if nm in('ba','ln') else 0.05*min(F.shape); detail(F,F0[max(0,c[1]):c[3],max(0,c[0]):c[2]],f'{OUT}/relief_{nm}.jpg',fe,B,R,GRP.get(nm,2)); boxes[nm]=dict(zip('xywh',B))
    if nm in('ba','ln','le'): P[nm]=(F,B,R)
json.dump(boxes,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'boxes.json'),'w'),indent=0)
