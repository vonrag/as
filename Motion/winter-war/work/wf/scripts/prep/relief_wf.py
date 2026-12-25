import math, json, sys, numpy as np
from PIL import Image
from wfgeo import *
def load_mosaic(dirn,z,lon0,lon1,lat0,lat1):
    x0,y1=tile_xy(lon0,lat0,z); x1,y0=tile_xy(lon1,lat1,z)
    X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1)
    mos=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),dtype=np.float32)
    for x in range(X0,X1+1):
        for y in range(Y0,Y1+1):
            a=np.array(Image.open(f'{dirn}/t_{x}_{y}.png').convert('RGB'),dtype=np.float32)
            mos[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return mos,X0,Y0
def build(name,dirn,z,box,R,ZF,lonr,latr,tint_div=1800.0,tint_amt=0.08,out_q=84,seam_rows=(),seam_cols=()):
    bx,by,bw,bh=box
    OW,OH=int(round(bw*R)),int(round(bh*R))
    mos,X0,Y0=load_mosaic(dirn,z,lonr[0],lonr[1],latr[0],latr[1])
    N=2**z*256
    E=np.empty((OH,OW),dtype=np.float32)
    xs=bx+(np.arange(OW)+0.5)/R
    lam=(xs-MAP_W/2)/KS
    lon=CLON+np.degrees(lam)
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
    Eb=np.maximum(E,0)
    for _ in range(2): Eb=(Eb+np.roll(Eb,1,0)+np.roll(Eb,-1,0)+np.roll(Eb,1,1)+np.roll(Eb,-1,1))/5
    # метры на пиксель по строкам
    ysr=by+(np.arange(OH)+0.5)/R
    latrow=np.arctan(np.sinh(mer(CLAT)-(ysr-MAP_H/2)/KS))
    mpp=(6371008.0*np.cos(latrow)/(KS*R)).astype(np.float32)[:,None]
    dzdy,dzdx=np.gradient(Eb); dzdy=dzdy/mpp; dzdx=dzdx/mpp
    for (a,b) in seam_rows:
        for r in range(a+1,b):
            u=(r-a)/(b-a); dzdy[r]=dzdy[a]*(1-u)+dzdy[b]*u
    for (a,b) in seam_cols:
        for c in range(a+1,b):
            u=(c-a)/(b-a); dzdx[:,c]=dzdx[:,a]*(1-u)+dzdx[:,b]*u
    slope=np.arctan(ZF*np.hypot(dzdx,dzdy)); aspect=np.arctan2(-dzdx,dzdy)
    az=math.radians(315); alt=math.radians(42)
    hs=np.cos(alt)*np.cos(slope)+np.sin(alt)*np.sin(slope)*np.cos(az-aspect)
    out=np.clip(0.5+(hs-np.cos(alt))*1.8+np.clip(Eb/tint_div,0,1)*tint_amt,0,1)
    img=Image.fromarray((out*255).astype(np.uint8),'L')
    img.save(f'{name}.jpg',quality=out_q)
    print(name,img.size,float(out.mean()))
    return dict(x=bx,y=by,w=bw,h=bh,px=OW,py=OH)
which=sys.argv[1]
boxes={}
if which in ('ov','all'):
    boxes['ov']=build('relief_ov','tiles_ov',7,(0,0,MAP_W,MAP_H),3,float(sys.argv[2]) if len(sys.argv)>2 else 7.0,(5.5,44.5),(49.0,71.6))
if which in ('fin','all'):
    x0,y0=proj(18.5,70.8); x1,y1=proj(35.5,59.0)
    boxes['fin']=build('relief_fin','tiles_fin',8,(x0,y0,x1-x0,y1-y0),6,float(sys.argv[2]) if len(sys.argv)>2 else 9.0,(18.5,35.5),(59.0,70.8))
if which in ('isth','all'):
    x0,y0=proj(26.8,61.8); x1,y1=proj(32.6,59.4)
    boxes['isth']=build('relief_isth','tiles_isth',9,(x0,y0,x1-x0,y1-y0),14,float(sys.argv[2]) if len(sys.argv)>2 else 10.0,(26.8,32.6),(59.4,61.8),seam_rows=[(1355,1371)],seam_cols=[(1538,1552)])
json.dump(boxes,open(f'relief_boxes_{which}.json','w'))
print(boxes)
