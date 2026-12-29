# светотень (overlay) для карты «Харьков»: обзор z7, юг и Волга z9, Харьков z10, Барвенковский выступ z11, район котла z12. Каждый слой — добавка к своему родителю.
import math, json, sys, os, numpy as np
from PIL import Image, ImageFilter
from khgeo import *
D=os.environ.get('VZDATA','/tmp/claude-0/s/165051780729/scratchpad/ygdata')
OUT=os.path.abspath(os.path.join (os.path.dirname(__file__),'../../public'))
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
        y1=min (OH,y0+300); ys=by+(np.arange(y0,y1)+0.5)/R; m=mer(CLAT)-(ys-MAP_H/2)/KS; pyv=(1-m/math.pi)/2*N-Y0*256
        px=np.clip(pxu,0,mos.shape[1]-1.001)[None,:]; py=np.clip(pyv,0,mos.shape[0]-1.001)[:,None]
        xx=np.floor(px).astype(np.int32); yy=np.floor(py).astype(np.int32); fx=(px-xx).astype(np.float32); fy=(py-yy).astype(np.float32)
        xx=np.broadcast_to(xx,(y1-y0,OW)); yy=np.broadcast_to(yy,(y1-y0,OW))
        E[y0:y1]=mos[yy,xx]*(1-fx)*(1-fy)+mos[yy,xx+1]*fx*(1-fy)+mos[yy+1,xx]*(1-fx)*fy+mos[yy+1,xx+1]*fx*fy
    print(name,OW,OH,round(float(E.min ())),round(float(E.max())),flush=True); return E
def shade(E,box,R,ZF,td,ta,blur):
    bx,by,bw,bh=box; OH,OW=E.shape; Eb=np.maximum(E,0)
    for _ in range(blur): Eb=(Eb+np.roll(Eb,1,0)+np.roll(Eb,-1,0)+np.roll(Eb,1,1)+np.roll(Eb,-1,1))/5
    ysr=by+(np.arange(OH)+0.5)/R; latrow=np.arctan(np.sinh(mer(CLAT)-(ysr-MAP_H/2)/KS)); mpp=(6371008.0*np.cos(latrow)/(KS*R)).astype(np.float32)[:,None]
    dzdy,dzdx=np.gradient(Eb); dzdy/=mpp; dzdx/=mpp; slope=np.arctan(ZF*np.hypot(dzdx,dzdy)); aspect=np.arctan2(-dzdx,dzdy); az=math.radians(315); alt=math.radians(42)
    hs=np.cos(alt)*np.cos(slope)+np.sin (alt)*np.sin (slope)*np.cos(az-aspect); return np.clip(0.5+(hs-np.cos(alt))*1.8+np.clip(Eb/td,0,1)*ta,0,1).astype(np.float32)
def boxof(lo0,lo1,la0,la1): x0,y0=proj(lo0,la1); x1,y1=proj(lo1,la0); return (x0,y0,x1-x0,y1-y0)
def detail(F,G,out,fe):
    OH,OW=F.shape; Gi=np.asarray(Image.fromarray((G*255).astype(np.uint8),'L').resize((OW,OH),Image.BICUBIC),dtype=np.float32)/255
    yy=np.minimum(np.arange(OH),OH-1-np.arange(OH))[:,None]; xx=np.minimum(np.arange(OW),OW-1-np.arange(OW))[None,:]; r=np.clip(np.minimum(yy,xx)/float(fe),0,1); r=r*r*(3-2*r)
    Image.fromarray((np.clip(0.5+(F-Gi)*r,0,1)*255).astype(np.uint8),'L').save(out,quality=86); print(out.split('/')[-1],(OW,OH),flush=True)
P={}; boxes={}; BOV=boxof(*OV[:4]); R=2.5
E=sample('ov',OV[4],BOV,R,OV[:2],OV[2:4]); S=shade(E,BOV,R,8.0,300.0,0.12,3); Image.fromarray((S*255).astype(np.uint8),'L').save(OUT+'/relief_ov.jpg',quality=86); P['ov']=(S,BOV,R); boxes['ov']=dict(zip('xywh',BOV))
for nm,(lo0,lo1,la0,la1,z,R,ZF,par) in BOX.items():
    B=boxof(lo0,lo1,la0,la1); E=sample(nm,z,B,R,(lo0,lo1),(la0,la1)); F=shade(E,B,R,ZF,250.0,0.09 if z>9 else 0.1,4 if z<12 else 5); F0,B0,R0=P[par]
    c=[int(round((B[0]-B0[0])*R0)),int(round((B[1]-B0[1])*R0)),int(round((B[0]+B[2]-B0[0])*R0)),int(round((B[1]+B[3]-B0[1])*R0))]
    fe=8*R if nm in ('ue','vo') else 0.05*min (F.shape); detail(F,F0[max(0,c[1]):c[3],max(0,c[0]):c[2]],f'{OUT}/relief_{nm}.jpg',fe); boxes[nm]=dict(zip('xywh',B))
    if nm in ('ue','kh','kb'): P[nm]=(F,B,R)
json.dump(boxes,open(os.path.join (os.path.dirname(os.path.abspath(__file__)),'boxes.json'),'w'),indent=0)
