import math, numpy as np
from PIL import Image
S='/tmp/claude-0/s/165051780729/scratchpad/'
SC=1000.0; C0=(-55.0,-47.0); TX,TY=487.5,500.0
def merc(lat): return math.log(math.tan(math.pi/4+math.radians(lat)/2))
def inv(x,y):
    lon=C0[0]+math.degrees((x-TX)/SC)
    ym=merc(C0[1])+(TY-y)/SC
    lat=math.degrees(2*np.arctan(np.exp(ym))-math.pi/2)
    return lon,lat
def mosaic(z,x0,x1,y0,y1,d):
    m=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),dtype=np.float32)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            a=np.array(Image.open(f'{S}{d}/t_{x}_{y}.png').convert('RGB'),dtype=np.float32)
            m[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return m
def render(name,ux0,uy0,uw,uh,K,Z,X0,X1,Y0,Y1,d,ZF,floor=0):
    OW,OH=int(uw*K),int(uh*K)
    xs=ux0+(np.arange(OW)+0.5)/K; ys=uy0+(np.arange(OH)+0.5)/K
    lon=C0[0]+np.degrees((xs-TX)/SC)
    ym=merc(C0[1])+(TY-ys)/SC
    lat=np.degrees(2*np.arctan(np.exp(ym))-math.pi/2)
    LON,LAT=np.meshgrid(lon,lat)
    mos=mosaic(Z,X0,X1,Y0,Y1,d); N=2**Z*256
    px=(LON+180)/360*N-X0*256
    r=np.radians(LAT); py=(1-np.log(np.tan(r)+1/np.cos(r))/np.pi)/2*N-Y0*256
    px=np.clip(px,0,mos.shape[1]-1.001); py=np.clip(py,0,mos.shape[0]-1.001)
    x0=np.floor(px).astype(np.int32); y0=np.floor(py).astype(np.int32); fx=px-x0; fy=py-y0
    E=(mos[y0,x0]*(1-fx)*(1-fy)+mos[y0,x0+1]*fx*(1-fx*0)*(1-fy)*0+mos[y0,x0+1]*fx*(1-fy)+mos[y0+1,x0]*(1-fx)*fy+mos[y0+1,x0+1]*fx*fy).astype(np.float32)
    Eb=np.maximum(E,floor)
    # метров на пиксель вывода: единица карты = 1/SC рад → ~6371км/SC*cos(lat)
    mpp=(6371000.0/SC)/K*np.cos(np.radians(LAT))
    dzdy,dzdx=np.gradient(Eb)
    dzdx=dzdx/mpp; dzdy=dzdy/mpp
    slope=np.arctan(ZF*np.hypot(dzdx,dzdy)); aspect=np.arctan2(-dzdx,dzdy)
    az=math.radians(315); alt=math.radians(42)
    hs=np.cos(alt)*np.cos(slope)+np.sin(alt)*np.sin(slope)*np.cos(az-aspect)
    out=np.clip(0.5+(hs-np.cos(alt))*1.8+np.clip(Eb/2500,0,1)*0.06,0,1)
    Image.fromarray((out*255).astype(np.uint8),'L').save(f'public/{name}.jpg',quality=86)
    print(name,OW,OH,float(out.mean()))
render('relief',0,0,975,1000,3,6,17,27,35,46,'tiles_fk6',3.5)
# Фолкленды: lon -62.4..-56.6, lat -53.3..-50.6
def u(lon,lat): return TX+SC*math.radians(lon-C0[0]), TY-SC*(merc(lat)-merc(C0[1]))
a=u(-62.4,-50.6); b=u(-56.6,-53.3)
print(a,b)
render('relief_islands',a[0],a[1],b[0]-a[0],b[1]-a[1],45,9,167,175,340,345,'tiles_fk9',3)
open('public/islands_box.txt','w').write(f'{a[0]} {a[1]} {b[0]-a[0]} {b[1]-a[1]}')
