import sys,os,math,numpy as np
from PIL import Image
sys.path.insert(0,'scripts/prep')
from lngeo import *
D='/tmp/claude-0/s/165051780729/scratchpad/lndata/z11'
x0,y1=tile_xy(28.3,58.35,11); x1,y0=tile_xy(34.0,60.5,11)
X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1)
M=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),np.float32)
for x in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        a=np.asarray(Image.open(f'{D}/t_{x}_{y}.png').convert('RGB'),np.float32); M[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
np.save('/tmp/claude-0/s/165051780729/scratchpad/lndata/z11.npy',M); print(M.shape,X0,Y0)
def at(lo,la): x,y=tile_xy(lo,la,11); return M[int((y-Y0)*256),int((x-X0)*256)]
for n,p in dict(gulf=(29.5,60.1),gulf2=(29.9,59.97),bay=(30.1,59.95),kotlin=(29.75,60.0),ladoga=(31.5,60.2),shlis_bay=(31.1,60.0),neva=(30.99,59.93),neva_city=(30.4,59.93),volhov=(31.85,59.15),volhov2=(32.3,59.95),ilmen=(31.3,58.4)).items(): print(n,p,round(float(at(*p)),2))
gy,gx=np.gradient(M); flat=(np.hypot(gx,gy)<0.02)
im=np.zeros(M.shape+(3,),np.uint8); im[...]=60; im[M<=0.3]=(30,80,200); im[flat&(M>0.3)]=(200,160,40)
Image.fromarray(im).resize((M.shape[1]//5,M.shape[0]//5),Image.BILINEAR).save('/tmp/claude-0/s/165051780729/scratchpad/lb/water.png')
