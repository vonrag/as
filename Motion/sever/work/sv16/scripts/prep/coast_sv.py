# берег Балтики по высотам Terrarium в четырёх окнах (остальное — Natural Earth): маска «выше моря» → сглаживание → контур → упрощение
import json, math, os, sys, numpy as np
from PIL import Image, ImageDraw
from multiprocessing import Pool
from svgeo import *
from contour import blur, contours, area, dp
D=os.environ.get('SVDATA','/tmp/claude-0/s/165051780729/scratchpad/sevdata'); HERE=os.path.dirname(os.path.abspath(__file__))
WIN={'lp':(11,20.65,21.75,56.25,56.82),'sa':(10,21.55,24.05,57.8,59.25),'tl':(10,24.25,26.55,59.2,60.0),'lg':(10,27.65,28.68,59.4,59.9)}  # у Ленинграда и на юге Ладоги — контур воды из «Блокады» (water.json), Ханко — Natural Earth
FIX=json.load(open(HERE+'/coast_fix.json')) if os.path.exists(HERE+'/coast_fix.json') else {}
def job(k):
    Z,lo0,lo1,la0,la1=WIN[k]; x0,y1=tile_xy(lo0,la0,Z); x1,y0=tile_xy(lo1,la1,Z); X0,X1,Y0,Y1=int(x0),int(x1),int(y0),int(y1)
    M=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),bool)
    for x in range(X0,X1+1):
        for y in range(Y0,Y1+1):
            a=np.array(Image.open(f'{D}/z{Z}/t_{x}_{y}.png').convert('RGB'),dtype=np.float32); M[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=(a[...,0]*256+a[...,1]+a[...,2]/256-32768)>0.01
    px=lambda lo,la:(tile_xy(lo,la,Z)[0]*256-X0*256,tile_xy(lo,la,Z)[1]*256-Y0*256)
    for kind,v in (('land',1),('water',0)):
        for P in FIX.get(k,{}).get(kind,[]):
            I=Image.new('L',(M.shape[1],M.shape[0]),0); ImageDraw.Draw(I).polygon([px(*p) for p in P],fill=1); m=np.asarray(I,bool); M=(M|m) if v else (M&~m)
    c0=[int(round(v)) for v in px(lo0,la1)]; c1=[int(round(v)) for v in px(lo1,la0)]; M=M[c0[1]:c1[1],c0[0]:c1[0]]; F=M.astype(np.float32)
    for _ in range(4): F=blur(F)
    F[0,:]=F[-1,:]=0; F[:,0]=F[:,-1]=0; R=contours(F); A=[area(r) for r in R]; sg=1 if max(A,key=abs)>0 else -1; mn=260 if Z==11 else 90
    n=2**Z*256; ll=lambda x,y:(round((x+0.5+c0[0]+X0*256)/n*360-180,5),round(math.degrees(math.atan(math.sinh(math.pi*(1-2*(y+0.5+c0[1]+Y0*256)/n)))),5)); out=[]
    for r,a in zip(R,A):
        if not ((a*sg>0 and abs(a)>mn) or (a*sg<0 and abs(a)>mn*6)): continue
        i=max(range(len(r)),key=lambda i:r[i][0]+r[i][1]*0.37); r=r[i:]+r[:i]+[r[i]]; q=[ll(*p) for p in dp(r,0.8 if Z==11 else 0.55)]
        if len(q)>4: out.append(q[:-1] if q[0]==q[-1] else q)
    return k,{'win':WIN[k][1:],'rings':out}
if __name__=='__main__':
    with Pool(4) as p: R=dict(p.map(job,list(WIN)))
    for k,v in R.items(): print(k,'колец',len(v['rings']),'точек',sum(map(len,v['rings'])))
    W=json.load(open(HERE+'/water.json')); R['le']={'win':(28.68,30.55,59.60,60.28),'rings':[[(28.68,59.60),(30.55,59.60),(30.55,60.28),(28.68,60.28)]]+[[tuple(p) for p in r] for r in W['gulf']]}
    json.dump(R,open(HERE+'/coast.json','w'),separators=(',',':'))
