# береговая линия Чёрного и Азовского морей по высотам Terrarium z11 (28–40,5° в. д., 44,2–47,6° с. ш.):
# маска «выше уровня моря» → сглаживание → контур (marching squares) → упрощение; вне окна — Natural Earth.
import sys, json, math, os, numpy as np
from PIL import Image, ImageDraw
from yggeo import *
from contour import blur, contours, area, dp
D=os.environ.get('VZDATA','/tmp/claude-0/s/165051780729/scratchpad/ygdata'); Z=11; WIN=(28.0,40.5,44.2,47.6)
x0,y1=tile_xy(WIN[0],WIN[2],Z); x1,y0=tile_xy(WIN[1],WIN[3],Z); X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1); W_,H_=(X1-X0+1)*256,(Y1-Y0+1)*256
M=np.zeros((H_,W_),dtype=bool)
for x in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        a=np.array(Image.open(f'{D}/z{Z}/t_{x}_{y}.png').convert('RGB'),dtype=np.float32)
        M[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=(a[...,0]*256+a[...,1]+a[...,2]/256-32768)>0
px=lambda lo,la:(tile_xy(lo,la,Z)[0]*256-X0*256,tile_xy(lo,la,Z)[1]*256-Y0*256)
# дельты и плавни ниже нуля — суша; севастопольские бухты — вода
LANDP=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'coast_fix.json')))
for k,v in (('land',1),('water',0)):
    I=Image.new('L',(W_,H_),0); d=ImageDraw.Draw(I)
    for P in LANDP[k]: d.polygon([px(*p) for p in P],fill=1)
    m=np.asarray(I,dtype=bool); M=(M|m) if v else (M&~m)
# дельты, где высоты около нуля: объединить с сушей Natural Earth
NE=json.load(open('geodata_raw.json'))['countries']['L']; I=Image.new('L',(W_,H_),0); d=ImageDraw.Draw(I)
for P in NE: d.polygon([px(*p) for p in P[0]],fill=1)
ne=np.asarray(I,dtype=bool)
for lo0,lo1,la0,la1 in LANDP['ne']:
    a,b=[int(v) for v in px(lo0,la1)],[int(v) for v in px(lo1,la0)]; q=(slice(max(0,a[1]),b[1]),slice(max(0,a[0]),b[0])); M[q]|=ne[q]
# окно
c0=[int(round(v)) for v in px(WIN[0],WIN[3])]; c1=[int(round(v)) for v in px(WIN[1],WIN[2])]
M=M[c0[1]:c1[1],c0[0]:c1[0]]; ox,oy=c0; h,w=M.shape; print('растр',w,h)
F=M.astype(np.float32)
for _ in range(6): F=blur(F)
# рамка — вода, чтобы контуры замыкались по краю окна
F[0,:]=F[-1,:]=0; F[:,0]=F[:,-1]=0
rings=contours(F)
A=[area(r) for r in rings]; big=max(A,key=abs); sg=1 if big>0 else -1
print('колец',len(rings),'самое большое',round(big))
keep=[r for r,a in zip(rings,A) if (a*sg>0 and abs(a)>900) or (a*sg<0 and abs(a)>4000)]; print('оставлено',len(keep))
def ll(x,y):
    n=2**Z*256; return (round((x+0.5+ox+X0*256)/n*360-180,5),round(math.degrees(math.atan(math.sinh(math.pi*(1-2*(y+0.5+oy+Y0*256)/n)))),5))
SV=(33.32,33.78,44.36,44.72)
out=[]
for r in keep:
    i=max(range(len(r)),key=lambda i:r[i][0]*1.0+r[i][1]*0.37); r=r[i:]+r[:i]+[r[i]]      # начало кольца — в углу
    # крупный план Севастополя — точнее
    S=[]; cur=[]; ins=None
    for p in r:
        lo,la=ll(*p); q=SV[0]<lo<SV[1] and SV[2]<la<SV[3]
        if ins is not None and q!=ins: cur.append(p); S.append((ins,cur)); cur=[p]
        else: cur.append(p)
        ins=q
    S.append((ins,cur)); R=[]
    for q,c in S: R+=[ll(*p) for p in (dp(c,0.4 if q else 1.9) if len(c)>2 else c)][(1 if R else 0):]
    if len(R)>4: out.append(R[:-1] if R[0]==R[-1] else R)
print('точек',sum(map(len,out)),'колец',len(out),sorted(map(len,out))[-6:])
json.dump({'win':WIN,'rings':out},open('coast.json','w'),separators=(',',':'))
