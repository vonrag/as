import math, numpy as np, sys
from PIL import Image
S='/tmp/claude-0/s/165051780729/scratchpad/'
ZF=float(sys.argv[1]) if len(sys.argv)>1 else 5.0
K=4; OW,OH=975*K,1000*K
Z=6; X0,X1,Y0,Y1=49,71,16,38
N=2**Z*256
mos=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),dtype=np.float32)
for xu in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        a=np.array(Image.open(f'{S}tiles_ph6/t_{xu%64}_{y}.png').convert('RGB'),dtype=np.float32)
        mos[(y-Y0)*256:(y-Y0+1)*256,(xu-X0)*256:(xu-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
print('mosaic',mos.shape,float(mos.min()),float(mos.max()))
SC=450.0; m24=math.asinh(math.tan(math.radians(24)))
E=np.empty((OH,OW),dtype=np.float32)
xs=np.arange(OW,dtype=np.float64)/K
lam=(xs-487.5)/SC  # рад
lon360=160+np.degrees(lam)
pxu=(lon360+180)/360*N-X0*256  # непрерывная координата x в мозаике
for y0 in range(0,OH,400):
    y1=min(OH,y0+400)
    ys=np.arange(y0,y1,dtype=np.float64)/K
    m=m24-(ys-500)/SC
    lat=np.arctan(np.sinh(m))
    pyv=(1-m/math.pi)/2*N-Y0*256
    px=np.clip(pxu,0,mos.shape[1]-1.001)[None,:]; py=np.clip(pyv,0,mos.shape[0]-1.001)[:,None]
    x0=np.floor(px).astype(np.int32); yy0=np.floor(py).astype(np.int32); fx=(px-x0).astype(np.float32); fy=(py-yy0).astype(np.float32)
    x0=np.broadcast_to(x0,(y1-y0,OW)); yy0=np.broadcast_to(yy0,(y1-y0,OW))
    E[y0:y1]=mos[yy0,x0]*(1-fx)*(1-fy)+mos[yy0,x0+1]*fx*(1-fy)+mos[yy0+1,x0]*(1-fx)*fy+mos[yy0+1,x0+1]*fx*fy
print('E done',float(E.min()),float(E.max()))
Eb=np.maximum(E,0)
for _ in range(2):
    Eb=(Eb+np.roll(Eb,1,0)+np.roll(Eb,-1,0)+np.roll(Eb,1,1)+np.roll(Eb,-1,1))/5
R=6371008.0
latrow=np.arctan(np.sinh(m24-(np.arange(OH)/K-500)/SC))
mpp=(R*np.cos(latrow)/(SC*K)).astype(np.float32)[:,None]
dzdy,dzdx=np.gradient(Eb)
dzdy=dzdy/mpp; dzdx=dzdx/mpp
slope=np.arctan(ZF*np.hypot(dzdx,dzdy)); aspect=np.arctan2(-dzdx,dzdy)
az=math.radians(315); alt=math.radians(42)
hs=np.cos(alt)*np.cos(slope)+np.sin(alt)*np.sin(slope)*np.cos(az-aspect)
out=np.clip(0.5+(hs-np.cos(alt))*1.8+np.clip(Eb/4000,0,1)*0.08,0,1)
img=Image.fromarray((out*255).astype(np.uint8),'L')
img.save(S+'relief_ph.jpg',quality=86)
print(img.size,float(out.mean()))
