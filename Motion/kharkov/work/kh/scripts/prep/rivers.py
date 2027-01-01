"""Русла по рельефу (наименьшая стоимость пути по высотам): Северский Донец, Берека, Оскол.
usage: python3 -I scripts/prep/rivers.py → src/rivers.json"""
import heapq, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
from multiprocessing import Pool
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
D=os.environ.get('VZDATA','/tmp/claude-0/s/165051780729/scratchpad/ygdata'); MO=os.path.join(HERE,'../../../../../'); SC='/tmp/claude-0/s/165051780729/scratchpad/'
src=open(MO+'podolsk/work/pk/scripts/prep/rivers.py',encoding='utf-8').read(); exec(src[src.index('class Relief'):src.index('if __name__')])
_G=json.load(open(os.path.join(HERE,'../../src/geodata.json')))['rivers']; NE=max((r['p'] for r in _G if r['n']=='Donets_'),key=len)
_d=[tuple(p) for p in NE if p[1]<50.62 and p[0]<38.55]
JOBS=dict(
 sd1=((10,36.3,37.3,49.6,50.75,1,6),[(36.62,50.58),(36.86,50.42),(36.87,50.29),(36.79,50.17),(36.81,50.07),(36.93,49.9),(36.70,49.81),(36.53,49.72),(36.37,49.67)],4),
 sd2=((11,36.16,37.49,48.8,49.74,1,8),[(36.37,49.67),(36.332,49.6),(36.45,49.535),(36.58,49.515),(36.70,49.455),(36.79,49.405),(36.98,49.38),(37.165,49.34),(37.09,49.28),(36.95,49.31),(36.92,49.22),(36.91,49.17),(36.99,49.17),(37.17,49.14),(37.27,49.21),(37.31,49.13),(37.43,49.08)],4),
 sd3=((10,37.3,38.7,48.7,49.2,1,6),[(37.43,49.08),(37.52,49.02),(37.66,48.96),(37.95,48.92),(38.2,48.93),(38.45,48.93)],4),
 ber=((11,36.16,37.1,49.05,49.6,1,8),[(36.2,49.47),(36.28,49.37),(36.36,49.32),(36.46,49.30),(36.55,49.23),(36.61,49.165),(36.75,49.125),(36.86,49.13),(36.93,49.15)],3),
 osk=((10,37.3,38.2,49.0,50.3,1,6),[(38.04,50.13),(37.8,49.98),(37.65,49.7),(37.66,49.55),(37.56,49.38),(37.555,49.3),(37.51,49.22),(37.42,49.17),(37.41,49.1)],3),
)
def job(k): b,P,r=JOBS[k]; return k,Relief(*b).river(P,r)
if __name__=='__main__':
    # без «усов»: если путь вернулся на своё место, петля выбрасывается
    _r=Relief.river
    def clean(o):
        seen={}; r=[]
        for p in o:
            hit=[seen[q] for dx in (-1,0,1) for dy in (-1,0,1) if (q:=(p[0]+dx,p[1]+dy)) in seen and seen[q]<len(r)-6]
            if hit:
                j=min(hit)
                for q in r[j+1:]: seen.pop(q,None)
                r=r[:j+1]
            seen[p]=len(r); r.append(p)
        return r
    def river(s,pts,r=8):
        P=[s.low(*p,r) for p in pts]; o=[]
        for a,b in zip(P,P[1:]): o+=s.path(a,b)[(1 if o else 0):]
        Q=[s.ll(*p) for p in clean(o)]
        for _ in range(3): Q=[Q[0]]+[tuple((Q[i-1][k]+2*Q[i][k]+Q[i+1][k])/4 for k in (0,1)) for i in range(1,len(Q)-1)]+[Q[-1]]
        return [[round(a,5),round(b,5)] for a,b in Q[::2]+[Q[-1]]]
    Relief.river=river
    with Pool(4) as pool: res=[pool.apply_async(job,(k,)) for k in JOBS]; R=dict(r.get() for r in res)
    near=lambda q,L: min(range(len(L)),key=lambda i:(L[i][0]-q[0])**2+(1.53*(L[i][1]-q[1]))**2)
    a,b,c=R.pop('sd1'),R.pop('sd2'),R.pop('sd3')
    def join(a,b):   # два куска сходятся в ближайших друг к другу точках, без хвостов
        best=min(((a[i][0]-b[j][0])**2+(1.53*(a[i][1]-b[j][1]))**2,-i,j) for i in range(max(0,len(a)-60),len(a)) for j in range(min(60,len(b)))); return a[:1-best[1]]+b[best[2]:]
    sd=join(join(a,b),c); R=dict(sd=sd,ber=R['ber']+[sd[near(R['ber'][-1],sd)]],osk=R['osk'][:-1]+[sd[near(R['osk'][-1],sd)]])
    json.dump(R,open(os.path.join(HERE,'../../src/rivers.json'),'w')); print({k:len(v) for k,v in R.items()})
