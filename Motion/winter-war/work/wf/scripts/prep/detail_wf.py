# слои детализации: «тонкая» тень минус «грубая» тень, 50% серого = нейтрально для overlay
import numpy as np
from PIL import Image
OV=dict(x=0,y=0,w=1000,h=1192,R=3)
FIN=dict(x=328.9228267195158,y=16.423572876886055,w=447.43260704126635,h=745.6719394251822,R=6)
ISTH=dict(x=547.375217216134,y=612.7912346347334,w=152.6534776964321,h=128.74356199053125,R=14)
def det(full,ref,refbox,box,out,gain=1.0,fe=60):
    F=np.asarray(Image.open(full),dtype=np.float32)/255
    OH,OW=F.shape
    r=Image.open(ref); Rr=refbox['R']
    x0=(box['x']-refbox['x'])*Rr; y0=(box['y']-refbox['y'])*Rr
    c=r.crop((int(round(x0)),int(round(y0)),int(round(x0+box['w']*Rr)),int(round(y0+box['h']*Rr)))).resize((OW,OH),Image.BICUBIC)
    G=np.asarray(c,dtype=np.float32)/255
    # feather: детализация плавно сходит на нет у краёв растра (нет шва на границе)
    yy=np.minimum(np.arange(OH),OH-1-np.arange(OH))[:,None]; xx=np.minimum(np.arange(OW),OW-1-np.arange(OW))[None,:]
    ramp=np.clip(np.minimum(yy,xx)/float(fe),0,1); ramp=ramp*ramp*(3-2*ramp)
    d=np.clip(0.5+(F-G)*gain*ramp,0,1)
    Image.fromarray((d*255).astype(np.uint8),'L').save(out,quality=88)
    print(out,float(np.abs(d-0.5).mean()))
det('relief_fin_full.jpg','relief_ov.jpg',OV,FIN,'relief_fin.jpg')
det('relief_isth_full.jpg','relief_fin_full.jpg',FIN,ISTH,'relief_isth.jpg',fe=120)
