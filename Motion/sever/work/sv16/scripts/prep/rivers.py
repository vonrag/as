"""Русла по рельефу (наименьшая стоимость пути по высотам): Луга, Шелонь, Двина у Даугавпилса, Дубиса, Великая, Нарва, Плюсса, Тихвинка; Нева и Волхов — из «Блокады».
usage: python3 -I scripts/prep/rivers.py → src/rivers.json"""
import heapq, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
from multiprocessing import Pool
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from contour import blur, contours, area, dp
D=os.environ.get('SVDATA','/tmp/claude-0/s/165051780729/scratchpad/sevdata'); MO=os.path.join(HERE,'../../../../../'); SC='/tmp/claude-0/s/165051780729/scratchpad/'
src=open(MO+'podolsk/work/pk/scripts/prep/rivers.py',encoding='utf-8').read(); exec(src[src.index('class Relief'):src.index('if __name__')])
JOBS=dict(
 luga=((10,27.9,30.85,58.32,59.9,1,5),[(30.55,58.42),(30.12,58.60),(29.85,58.74),(29.68,58.92),(29.42,58.98),(29.10,59.00),(28.90,59.09),(28.93,59.20),(28.72,59.31),(28.55,59.38),(28.40,59.50),(28.25,59.60),(28.10,59.66)],4),
 shelon=((10,29.65,31.9,57.52,58.5,1,5),[(30.05,57.62),(30.25,57.80),(30.52,57.85),(30.33,58.10),(30.55,58.17),(30.72,58.20),(30.95,58.24),(31.10,58.22)],4),
 dvina=((11,25.75,27.35,55.55,56.24,2,8),[(27.30,55.83),(27.05,55.82),(26.80,55.85),(26.52,55.87),(26.25,55.90),(26.15,56.02),(26.00,56.15)],6),
 dubysa=((11,22.45,24.15,55.07,55.74,2,8),[(23.10,55.70),(23.18,55.55),(23.27,55.42),(23.38,55.30),(23.43,55.17)],6),
 velik=((11,27.55,29.2,57.02,58.1,2,8),[(28.85,57.06),(28.55,57.20),(28.36,57.34),(28.30,57.50),(28.33,57.65),(28.33,57.82),(28.15,57.87)],6),
 narva=((10,27.65,28.6,58.9,59.6,1,5),[(27.74,58.99),(27.95,59.17),(28.18,59.28),(28.20,59.37),(28.12,59.44),(28.04,59.47)],4),
 pluss=((10,27.65,30.3,58.32,59.6,1,5),[(29.90,58.42),(29.35,58.43),(28.95,58.60),(28.50,58.75),(28.10,58.95),(28.05,59.15),(28.16,59.28)],4),
 tigoda=((10,31.3,35.3,59.02,61.1,1,5),[(33.55,59.63),(33.25,59.72),(33.00,59.85),(32.60,59.95),(32.55,60.12)],4),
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
    # Нева и Волхов — из «Блокады»
    import re; W=json.load(open(HERE+'/water.json')); q=open(MO+'blockade/work/bl/src/geo.ts',encoding='utf-8').read(); NV=json.loads(re.search(r'NEVA_CL: LL\[\] = (\[\[.*?\]\]);',q,re.S).group(1))
    R['neva']=NV[:-2]+[p for p in W['neva2'] if p[0]>30.247]; R['volhov']=W['volkhov']
    json.dump(R,open(os.path.join(HERE,'../../src/rivers.json'),'w')); print({k:len(v) for k,v in R.items()})
