import math, json, numpy as np
from PIL import Image, ImageFilter
S='/tmp/claude-0/s/165051780729/scratchpad/'
M=np.load(S+'cop/oahu_cop.npy')            # lon -159..-157 (cols 7200), lat 22..21 (rows 3600)
SC=450.0; m24=math.asinh(math.tan(math.radians(24)))
def prj(lon,lat):
    return 487.5+SC*math.radians(lon+360-160), 500-SC*(math.asinh(math.tan(math.radians(lat)))-m24)
# бинарная маска суши (медианный фильтр убирает одиночные пиксели: пирсы/корабли в DSM)
mask0=(M>0.05).astype(np.uint8)*255
mk=np.array(Image.fromarray(mask0).filter(ImageFilter.MedianFilter(3)),dtype=np.float32)/255
Eb=np.maximum(M,0).astype(np.float32)
def box(a,n):
    for _ in range(n):
        a=(a+np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1)+np.roll(a,(1,1),(0,1))+np.roll(a,(1,-1),(0,1))+np.roll(a,(-1,1),(0,1))+np.roll(a,(-1,-1),(0,1)))/9
    return a
def bake(name,lon0,lon1,lat0,lat1,U,ZF,blurE,blurM):
    x0,y1=prj(lon0,lat0); x1,y0=prj(lon1,lat1)   # y1 > y0 (юг ниже)
    W=int(round((x1-x0)*U)); H=int(round((y1-y0)*U))
    xs=x0+(np.arange(W)+0.5)/U; ys=y0+(np.arange(H)+0.5)/U
    lon=160+np.degrees((xs-487.5)/SC)-360
    m=m24-(ys-500)/SC; lat=np.degrees(np.arctan(np.sinh(m)))
    col=(lon+159)*3600-0.5; row=(22-lat)*3600-0.5
    c0=np.floor(col).astype(int); r0=np.floor(row).astype(int); fx=(col-c0).astype(np.float32)[None,:]; fy=(row-r0).astype(np.float32)[:,None]
    def samp(A):
        a=A[r0[:,None],c0[None,:]]; b=A[r0[:,None],c0[None,:]+1]; c=A[r0[:,None]+1,c0[None,:]]; d=A[r0[:,None]+1,c0[None,:]+1]
        return a*(1-fx)*(1-fy)+b*fx*(1-fy)+c*(1-fx)*fy+d*fx*fy
    E=samp(Eb); MK=samp(mk)
    E=box(E,blurE); MK=box(MK,blurM)
    alpha=np.clip((MK-0.5)*5.0+0.5,0,1)   # гладкая береговая линия
    mpp=13177.0/U
    dzdy,dzdx=np.gradient(E,mpp)
    slope=np.arctan(ZF*np.hypot(dzdx,dzdy)); aspect=np.arctan2(-dzdx,dzdy)
    az=math.radians(315); alt=math.radians(42)
    hs=np.cos(alt)*np.cos(slope)+np.sin(alt)*np.sin(slope)*np.cos(az-aspect)
    s=np.clip(0.5+(hs-np.cos(alt))*1.5+np.clip(E/1200,0,1)*0.10,0.27,1)
    base=np.array([126,42,40],dtype=np.float32)
    k=np.clip(2*s,0,1.6)[...,None]
    rgb=np.clip(base*k+np.clip(E/1200,0,1)[...,None]*np.array([40,25,10],dtype=np.float32),0,255)
    out=np.dstack([rgb,alpha*255]).astype(np.uint8)
    b=max(blurE,blurM)+3
    out[:b]=out[b]; out[-b:]=out[-b-1]; out[:,:b]=out[:,b:b+1]; out[:,-b:]=out[:,-b-1:-b]
    Image.fromarray(out,'RGBA').save(S+name+'.png',optimize=True)
    print(name,W,H,'box',x0,y0,x1,y1)
    return dict(x=x0,y=y0,w=x1-x0,h=y1-y0)
res={}
res['oahu']=bake('oahu',-158.30,-157.62,21.22,21.74,450,1.6,1,1)
res['ph']=bake('ph_detail',-158.01,-157.88,21.29,21.43,2200,1.6,6,3)
json.dump(res,open(S+'oahu_boxes.json','w'))
