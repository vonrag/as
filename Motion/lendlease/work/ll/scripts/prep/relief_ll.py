# светотень (overlay) для карты «Ленд-лиз»: ov — весь мир (z4, тайлы по x по кругу), ir — Иран и Кавказ (z6, слой детализации)
import math, json, sys, os, numpy as np
from PIL import Image, ImageFilter
from llgeo import *
D=os.environ.get('LLDATA','/tmp/claude-0/s/165051780729/scratchpad/lldata')
OUT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../public'))
def load_mosaic(dirn,z,lon0,lon1,lat0,lat1):
    x0,y1=tile_xy(lon0,lat0,z); x1,y0=tile_xy(lon1,lat1,z)
    X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1)
    mos=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),dtype=np.float32)
    for x in range(X0,X1+1):
        for y in range(Y0,Y1+1):
            a=np.array(Image.open(f'{dirn}/t_{x%(2**z)}_{y}.png').convert('RGB'),dtype=np.float32)
            mos[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return mos,X0,Y0
def sample(name,z,box,R,lonr,latr):
    bx,by,bw,bh=box
    OW,OH=int(round(bw*R)),int(round(bh*R))
    mos,X0,Y0=load_mosaic(f'{D}/z{z}',z,lonr[0],lonr[1],latr[0],latr[1])
    N=2**z*256
    E=np.empty((OH,OW),dtype=np.float32)
    xs=bx+(np.arange(OW)+0.5)/R
    lon=CLON+np.degrees((xs-MAP_W/2)/KS)
    pxu=(lon+180)/360*N-X0*256
    for y0 in range(0,OH,300):
        y1=min(OH,y0+300)
        ys=by+(np.arange(y0,y1)+0.5)/R
        m=mer(CLAT)-(ys-MAP_H/2)/KS
        pyv=(1-m/math.pi)/2*N-Y0*256
        px=np.clip(pxu,0,mos.shape[1]-1.001)[None,:]; py=np.clip(pyv,0,mos.shape[0]-1.001)[:,None]
        xx=np.floor(px).astype(np.int32); yy=np.floor(py).astype(np.int32); fx=(px-xx).astype(np.float32); fy=(py-yy).astype(np.float32)
        xx=np.broadcast_to(xx,(y1-y0,OW)); yy=np.broadcast_to(yy,(y1-y0,OW))
        E[y0:y1]=mos[yy,xx]*(1-fx)*(1-fy)+mos[yy,xx+1]*fx*(1-fy)+mos[yy+1,xx]*(1-fx)*fy+mos[yy+1,xx+1]*fx*fy
    print(name,'E',OW,OH,float(E.min()),float(E.max()))
    return E
def shade(E,box,R,ZF,tint_div=1800.0,tint_amt=0.08,blur=2):
    bx,by,bw,bh=box; OH,OW=E.shape
    Eb=np.maximum(E,0)
    for _ in range(blur): Eb=(Eb+np.roll(Eb,1,0)+np.roll(Eb,-1,0)+np.roll(Eb,1,1)+np.roll(Eb,-1,1))/5
    ysr=by+(np.arange(OH)+0.5)/R
    latrow=np.arctan(np.sinh(mer(CLAT)-(ysr-MAP_H/2)/KS))
    mpp=(6371008.0*np.cos(latrow)/(KS*R)).astype(np.float32)[:,None]
    dzdy,dzdx=np.gradient(Eb); dzdy=dzdy/mpp; dzdx=dzdx/mpp
    slope=np.arctan(ZF*np.hypot(dzdx,dzdy)); aspect=np.arctan2(-dzdx,dzdy)
    az=math.radians(315); alt=math.radians(42)
    hs=np.cos(alt)*np.cos(slope)+np.sin(alt)*np.sin(slope)*np.cos(az-aspect)
    return np.clip(0.5+(hs-np.cos(alt))*1.8+np.clip(Eb/tint_div,0,1)*tint_amt,0,1)
def mn(a): return np.minimum.reduce([a,np.roll(a,1,0),np.roll(a,-1,0),np.roll(a,1,1),np.roll(a,-1,1)])
def mx(a): return np.maximum.reduce([a,np.roll(a,1,0),np.roll(a,-1,0),np.roll(a,1,1),np.roll(a,-1,1)])
def landmask(E,out,thr=0.5,op=2,blur=1.2,water=None):
    m=(E>thr).astype(np.float32)
    for _ in range(op): m=mn(m)
    for _ in range(op): m=mx(m)          # открытие: убрать «крошку» в море
    for _ in range(op): m=mx(m)
    for _ in range(op): m=mn(m)          # закрытие: залатать дыры на суше
    img=Image.fromarray((m*255).astype(np.uint8),'L')
    if water:   # бухты, которых нет в рельефе z11 (ориентировочный контур по карте города)
        from PIL import ImageDraw
        dr=ImageDraw.Draw(img)
        for poly in water[1]: dr.polygon([water[0](lo,la) for lo,la in poly],fill=0)
    img=img.filter(ImageFilter.GaussianBlur(blur))
    img.save(out); print(out,img.size,float(m.mean()))
def boxof(lo0,lo1,la0,la1):
    x0,y0=proj(lo0,la1); x1,y1=proj(lo1,la0); return (x0,y0,x1-x0,y1-y0)
def detail(F,G,out,fe):
    OH,OW=F.shape
    Gi=np.asarray(Image.fromarray((G*255).astype(np.uint8),'L').resize((OW,OH),Image.BICUBIC),dtype=np.float32)/255
    yy=np.minimum(np.arange(OH),OH-1-np.arange(OH))[:,None]; xx=np.minimum(np.arange(OW),OW-1-np.arange(OW))[None,:]
    ramp=np.clip(np.minimum(yy,xx)/float(fe),0,1); ramp=ramp*ramp*(3-2*ramp)
    d=np.clip(0.5+(F-Gi)*ramp,0,1)
    Image.fromarray((d*255).astype(np.uint8),'L').save(out,quality=88); print(out,(OW,OH))
boxes={}
lo0,lo1,la0,la1,z=RBOX['ov']; BOV=(0,0,MAP_W,MAP_H); ROV=4
Eo=sample('ov',z,BOV,ROV,(lo0,lo1),(la0,la1)); So=shade(Eo,BOV,ROV,6.0,tint_div=1500.0,tint_amt=0.12,blur=2)
Image.fromarray((So*255).astype(np.uint8),'L').save(OUT+'/relief.jpg',quality=86); boxes['ov']=dict(x=0,y=0,w=MAP_W,h=MAP_H)
lo0,lo1,la0,la1,z=RBOX['ir']; BL=boxof(lo0,lo1,la0,la1); RL=16
El=sample('ir',z,BL,RL,(lo0,lo1),(la0,la1)); Sl=shade(El,BL,RL,6.0,tint_div=900.0,tint_amt=0.1,blur=3)
c0=(int(round(BL[0]*ROV)),int(round(BL[1]*ROV)),int(round((BL[0]+BL[2])*ROV)),int(round((BL[1]+BL[3])*ROV)))
detail(Sl,So[c0[1]:c0[3],c0[0]:c0[2]],OUT+'/relief_ir.jpg',60)
boxes['ir']=dict(zip('xywh',BL))
json.dump(boxes,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'boxes.json'),'w'),indent=1); print(boxes)
