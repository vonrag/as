# светотень (overlay) и маски суши для карты «Севастополь 1944»
# ov — вся карта (z6), cr — Крым (z8), sev — Севастополь (z11); cr/sev — слои детализации (тонкая тень минус грубая)
import math, json, sys, os, numpy as np
from PIL import Image, ImageFilter
from svgeo import *
D=os.environ.get('SVDATA','/tmp/claude-0/s/165051780729/scratchpad/svdata')
OUT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../public'))
def load_mosaic(dirn,z,lon0,lon1,lat0,lat1):
    x0,y1=tile_xy(lon0,lat0,z); x1,y0=tile_xy(lon1,lat1,z)
    X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1)
    mos=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),dtype=np.float32)
    for x in range(X0,X1+1):
        for y in range(Y0,Y1+1):
            a=np.array(Image.open(f'{dirn}/t_{x}_{y}.png').convert('RGB'),dtype=np.float32)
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
# обзор
lo0,lo1,la0,la1,z=RBOX['ov']; BOV=(0,0,MAP_W,MAP_H); ROV=2.5
Eo=sample('ov',z,BOV,ROV,(lo0,lo1),(la0,la1)); So=shade(Eo,BOV,ROV,12.0)
Image.fromarray((So*255).astype(np.uint8),'L').save(OUT+'/relief.jpg',quality=86); boxes['ov']=dict(x=0,y=0,w=MAP_W,h=MAP_H)
# Крым
lo0,lo1,la0,la1,z=RBOX['cr']; BCR=boxof(lo0,lo1,la0,la1); RCR=6
Ec=sample('cr',z,BCR,RCR,(lo0,lo1),(la0,la1)); Sc=shade(Ec,BCR,RCR,14.0)
# грубая тень обзора, вырезанная под рамку Крыма
c0=(int(round(BCR[0]*ROV)),int(round(BCR[1]*ROV)),int(round((BCR[0]+BCR[2])*ROV)),int(round((BCR[1]+BCR[3])*ROV)))
detail(Sc,So[c0[1]:c0[3],c0[0]:c0[2]],OUT+'/relief_cr.jpg',60)
landmask(Ec,OUT+'/land_cr.png',op=1,blur=1.0)
boxes['cr']=dict(zip('xywh',BCR))
# Севастополь
lo0,lo1,la0,la1,z=RBOX['sev']; BSV=boxof(lo0,lo1,la0,la1); RSV=26
Es=sample('sev',z,BSV,RSV,(lo0,lo1),(la0,la1)); Ss=shade(Es,BSV,RSV,6.5,tint_div=500.0,tint_amt=0.1,blur=3)
c1=(int(round((BSV[0]-BCR[0])*RCR)),int(round((BSV[1]-BCR[1])*RCR)),int(round((BSV[0]+BSV[2]-BCR[0])*RCR)),int(round((BSV[1]+BSV[3]-BCR[1])*RCR)))
detail(Ss,Sc[c1[1]:c1[3],c1[0]:c1[2]],OUT+'/relief_sev.jpg',80)
BAYS=[
 [(33.500,44.6265),(33.515,44.6262),(33.530,44.6245),(33.545,44.6235),(33.560,44.6225),(33.575,44.620),(33.590,44.6165),(33.600,44.613),(33.610,44.609),(33.617,44.606),
  (33.616,44.6035),(33.605,44.6065),(33.590,44.6105),(33.575,44.614),(33.560,44.6165),(33.545,44.6175),(33.530,44.617),(33.515,44.6175),(33.500,44.619),(33.490,44.620)],
 [(33.531,44.6175),(33.5345,44.610),(33.536,44.603),(33.539,44.5975),(33.5415,44.598),(33.540,44.605),(33.539,44.612),(33.538,44.6175)],
 [(33.493,44.6165),(33.4955,44.608),(33.4975,44.604),(33.499,44.605),(33.498,44.612),(33.497,44.6175)],
 [(33.594,44.505),(33.597,44.497),(33.598,44.489),(33.6005,44.489),(33.5995,44.498),(33.5975,44.506)],
]
def topx(lo,la):
    x,y=proj(lo,la); return ((x-BSV[0])*RSV,(y-BSV[1])*RSV)
landmask(Es,OUT+'/land_sev.png',op=2,blur=1.5,water=(topx,BAYS))
boxes['sev']=dict(zip('xywh',BSV))
json.dump(boxes,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'boxes.json'),'w'),indent=1); print(boxes)
