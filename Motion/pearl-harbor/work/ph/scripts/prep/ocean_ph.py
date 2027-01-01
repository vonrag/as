import math, numpy as np, sys
from PIL import Image
S='/tmp/claude-0/s/165051780729/scratchpad/'
K=2; OW,OH=975*K,1000*K
Z=6; X0,X1,Y0,Y1=49,71,16,38
N=2**Z*256
mos=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),dtype=np.float32)
for xu in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        a=np.array(Image.open(f'{S}tiles_ph6/t_{xu%64}_{y}.png').convert('RGB'),dtype=np.float32)
        mos[(y-Y0)*256:(y-Y0+1)*256,(xu-X0)*256:(xu-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
SC=450.0; m24=math.asinh(math.tan(math.radians(24)))
E=np.empty((OH,OW),dtype=np.float32)
xs=np.arange(OW,dtype=np.float64)/K
lon360=160+np.degrees((xs-487.5)/SC)
pxu=(lon360+180)/360*N-X0*256
for y0 in range(0,OH,400):
    y1=min(OH,y0+400)
    ys=np.arange(y0,y1,dtype=np.float64)/K
    m=m24-(ys-500)/SC
    pyv=(1-m/math.pi)/2*N-Y0*256
    px=np.clip(pxu,0,mos.shape[1]-1.001)[None,:]; py=np.clip(pyv,0,mos.shape[0]-1.001)[:,None]
    x0=np.floor(px).astype(np.int32); yy0=np.floor(py).astype(np.int32); fx=(px-x0).astype(np.float32); fy=(py-yy0).astype(np.float32)
    x0=np.broadcast_to(x0,(y1-y0,OW)); yy0=np.broadcast_to(yy0,(y1-y0,OW))
    E[y0:y1]=mos[yy0,x0]*(1-fx)*(1-fy)+mos[yy0,x0+1]*fx*(1-fy)+mos[yy0+1,x0]*(1-fx)*fy+mos[yy0+1,x0+1]*fx*fy
sea=E<20
d=np.clip(-E,0,None)
for _ in range(2):
    d=(d+np.roll(d,1,0)+np.roll(d,-1,0)+np.roll(d,1,1)+np.roll(d,-1,1))/5
R=6371008.0
latrow=np.arctan(np.sinh(m24-(np.arange(OH)/K-500)/SC))
mpp=(R*np.cos(latrow)/(SC*K)).astype(np.float32)[:,None]
dzdy,dzdx=np.gradient(d); dzdy/=mpp; dzdx/=mpp
ZF=14.0
slope=np.arctan(ZF*np.hypot(dzdx,dzdy)); aspect=np.arctan2(-dzdx,dzdy)
az=math.radians(315); alt=math.radians(42)
hs=np.cos(alt)*np.cos(slope)+np.sin(alt)*np.sin(slope)*np.cos(az-aspect)
shade=np.clip(1+(hs-np.cos(alt))*2.2,0.55,1.7)
# цвет по глубине
stops=[(0,(58,98,150)),(200,(46,80,128)),(1500,(30,52,92)),(4000,(19,32,62)),(6500,(11,19,38)),(11000,(6,10,22))]
dd=np.array([s[0] for s in stops],dtype=np.float32); cc=np.array([s[1] for s in stops],dtype=np.float32)
col=np.stack([np.interp(d,dd,cc[:,i]) for i in range(3)],-1)
col=np.clip(col*shade[...,None],0,255)
alpha=np.where(sea,0.9,0.0)
# мягкий край у берега
out=np.dstack([col,alpha*255]).astype(np.uint8)
Image.fromarray(out,'RGBA').save(S+'ocean.png',optimize=True)
print(out.shape, float(d.max()))
