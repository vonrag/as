"""Русла по рельефу (наименьшая стоимость пути по высотам): Дон у Ростова, Тузлов, Аксай, Миус.
usage: python3 -I scripts/prep/rivers.py → src/rivers.json"""
import heapq, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
from multiprocessing import Pool
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
D=os.environ.get('VZDATA','/tmp/claude-0/s/165051780729/scratchpad/ygdata'); MO=os.path.join(HERE,'../../../../../'); SC='/tmp/claude-0/s/165051780729/scratchpad/'
src=open(MO+'podolsk/work/pk/scripts/prep/rivers.py',encoding='utf-8').read(); exec(src[src.index('class Relief'):src.index('if __name__')])
JOBS=dict(
 mius=((9,38.0,39.6,47.1,48.4,1,4),[(38.72,48.13),(38.90,47.95),(38.88,47.75),(38.87,47.57),(38.78,47.42),(38.72,47.34)],2),
 donr=((11,38.9,41.25,46.95,47.75,2,8),[(41.2,47.52),(40.9,47.50),(40.52,47.50),(40.3,47.38),(40.06,47.24),(39.87,47.25),(39.70,47.21),(39.5,47.16),(39.30,47.12)],4),
 tuzl=((11,38.8,40.2,47.2,47.95,2,8),[(39.05,47.76),(39.36,47.60),(39.62,47.47),(39.85,47.43),(40.06,47.40)],8),
 aksay=((11,39.8,40.9,47.15,47.75,2,8),[(40.75,47.60),(40.45,47.52),(40.2,47.42),(40.08,47.38),(39.9,47.27)],6),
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
    json.dump(R,open(os.path.join(HERE,'../../src/rivers.json'),'w')); print({k:len(v) for k,v in R.items()})
