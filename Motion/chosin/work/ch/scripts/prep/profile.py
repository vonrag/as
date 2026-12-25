# профиль высот вдоль дороги Хыннам — Юдам-ни (футы), 90 точек → src/profile.json
import sys, json, math, os, numpy as np
from extract_lib import *
G=json.load(open('src/geodata.json')); P=np.array(G['road']['msr']['p']); cut=G['road']['msr']['cut']
L=np.concatenate(([0],np.cumsum(np.hypot(*np.diff(P,axis=0).T)))); L/=L[-1]
m,ox,oy=mosaic(12,*RBOX['rd'][:4])
def h(x,y):
    lon=CLON+math.degrees((x-MAP_W/2)/KS); mm=mer(CLAT)-(y-MAP_H/2)/KS; n=2**12*256; return float(m[int((1-mm/math.pi)/2*n)-oy,int((lon+180)/360*n)-ox])
U=np.linspace(0,1,400); X=np.interp(U,L,P[:,0]); Y=np.interp(U,L,P[:,1]); H=np.array([max(0,h(a,b)) for a,b in zip(X,Y)])
MI=[(0,0),(L[cut[4]],37),(L[cut[5]],49.5),(L[cut[6]],53),(L[cut[7]],64),(1,78)]; mi=np.interp(U,[a for a,_ in MI],[b for _,b in MI])
k=np.hanning(13); k/=k.sum(); Hs=np.convolve(np.pad(H,6,mode='edge'),k,'valid'); q=np.linspace(0,78,90); out=np.interp(q,mi,Hs)*3.28084
json.dump([round(float(v)) for v in out],open('src/profile.json','w')); print([round(float(v)) for v in out][::6], max(out), 'Хагару',np.interp(64,q,out),'Кото',np.interp(53,q,out),'Чинхын',np.interp(43,q,out))
