"""Русла по рельефу (наименьшая стоимость пути по высотам): Ирпень, Днепр у Киева, Стырь, Иква, Миус, Дон у Ростова, Чёрная; Днепр у Запорожья — контуром.
usage: python3 -I scripts/prep/rivers.py → src/rivers.json"""
import heapq, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
from multiprocessing import Pool
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from contour import blur, contours, area, dp
D=os.environ.get('VZDATA','/tmp/claude-0/s/165051780729/scratchpad/ygdata'); MO=os.path.join(HERE,'../../../../../'); SC='/tmp/claude-0/s/165051780729/scratchpad/'
src=open(MO+'podolsk/work/pk/scripts/prep/rivers.py',encoding='utf-8').read(); exec(src[src.index('class Relief'):src.index('if __name__')])
JOBS=dict(
 irpen=((11,29.5,31.3,49.95,50.9,2,8),[(29.72,50.13),(29.95,50.25),(30.10,50.33),(30.22,50.39),(30.22,50.52),(30.30,50.65),(30.34,50.73),(30.39,50.765)],5),
 dneprk=((11,29.5,31.4,49.9,50.95,2,8),[(30.52,50.80),(30.52,50.62),(30.53,50.50),(30.57,50.42),(30.58,50.33),(30.66,50.22),(30.78,50.12),(30.95,50.03),(31.2,49.97),(31.32,50.0)],8),
 styr=((11,24.5,26.4,49.8,51.0,2,8),[(24.98,50.20),(25.10,50.36),(25.25,50.47),(25.40,50.56),(25.33,50.66),(25.33,50.75),(25.38,50.90)],5),
 ikva=((11,24.5,26.4,49.8,51.0,2,8),[(25.52,50.02),(25.63,50.15),(25.72,50.30),(25.74,50.41),(25.61,50.50),(25.44,50.56)],5),
 mius=((9,38.0,39.6,47.1,48.4,1,4),[(38.72,48.13),(38.90,47.95),(38.88,47.75),(38.87,47.57),(38.78,47.42),(38.72,47.34)],2),
 donr=((11,38.9,40.55,46.95,47.65,2,8),[(40.52,47.50),(40.3,47.38),(40.06,47.24),(39.87,47.25),(39.70,47.21),(39.5,47.16),(39.30,47.12)],4),
 chern=((12,33.32,34.0,44.38,44.86,1,6),[(33.605,44.603),(33.63,44.58),(33.655,44.555),(33.70,44.54),(33.76,44.53)],8),
)
def job(k): b,P,r=JOBS[k]; return k,Relief(*b).river(P,r)
def zap():
    # Днепр у Запорожья: водохранилище над плотиной и нижнее русло у Хортицы — контуром по высотам z12 (ниже 47,74° уже Каховское море, его в 1941 году не было)
    Q=Relief(12,34.83,35.4,47.68,48.0,1,2); H=Q.H; h,w=H.shape; out=[]
    for lo,hi,box in ((44.8,48.6,(34.98,35.2,47.868,48.1)),(-5,13.9,(34.98,35.22,47.735,47.8685))):
        m=((H>lo)&(H<=hi)).astype(np.float32); x0,y0=Q.px(box[0],box[3]); x1,y1=Q.px(box[1],box[2]); z=np.zeros_like(m); z[max(0,y0):y1,max(0,x0):x1]=m[max(0,y0):y1,max(0,x0):x1]
        for _ in range(3): z=blur(z)
        z[0]=z[-1]=0; z[:,0]=z[:,-1]=0; rs=contours(z); b=max(abs(area(r)) for r in rs); out.append([[list(map(lambda v:round(v,5),Q.ll(*p))) for p in dp(r+[r[0]],0.6)] for r in rs if abs(area(r))>max(300,b*0.01)])
    return 'zap',out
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
    with Pool(4) as pool: res=[pool.apply_async(job,(k,)) for k in JOBS]+[pool.apply_async(zap)]; R=dict(r.get() for r in res)
    Z=R.pop('zap'); json.dump(R,open(os.path.join(HERE,'../../src/rivers.json'),'w')); json.dump(Z,open(os.path.join(HERE,'../../src/zap.json'),'w')); print({k:len(v) for k,v in R.items()},[[len(r) for r in q] for q in Z])
