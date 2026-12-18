# слои детализации: «тонкая» тень минус «грубая» тень, 50% серого = нейтрально для overlay
import numpy as np, json, sys
from mosgeo import MAP_W, MAP_H, proj
from PIL import Image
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
OV=dict(x=0,y=0,w=MAP_W,h=MAP_H,R=3)
x0,y0=proj(33.0,57.6); x1,y1=proj(41.5,53.2)
MOS=dict(x=x0,y=y0,w=x1-x0,h=y1-y0,R=7)
det('relief_mos_full.jpg','relief_ov.jpg',OV,MOS,'relief_mos.jpg')
json.dump(MOS,open('box_mos.json','w')); print(MOS)
