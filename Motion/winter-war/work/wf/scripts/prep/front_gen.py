# Генератор геометрии «Советско-финляндской войны»: граница 1939 г., зоны уступленных земель, фазы фронта.
# Координаты — [долгота, широта]. Границы рисованы по описаниям и современной границе (Natural Earth 10m); точность ~5–10 км — для карты-ролика.
import json, math
from wfgeo import proj
D=json.load(open('geodata_raw.json'))
fi=[r for p in D['countries']['FI'] for r in p[:1]]
ru=[r for p in D['countries']['RU'] for r in p[:1]]
ruset=set((round(x,3),round(y,3)) for r in ru for x,y in r)
chain=None
for r in fi:
    cur=[(x,y) for x,y in r if (round(x,3),round(y,3)) in ruset]
    if len(cur)>50: chain=cur
assert chain
# индекс ближайшей вершины цепочки современной границы
def near(c,lon,lat):
    return min(range(len(c)),key=lambda i:(c[i][0]-lon)**2+((c[i][1]-lat)*2)**2)
def seg(c,a,b):   # участок цепочки между ближайшими к a и b вершинами (включительно)
    i,j=near(c,*a),near(c,*b)
    return c[i:j+1] if i<=j else c[j:i+1][::-1]
def thin(pts,km=9.0):  # прореживание: не чаще, чем раз в km
    out=[pts[0]]
    for p in pts[1:]:
        q=out[-1]; d=math.hypot((p[0]-q[0])*55.5*math.cos(math.radians(p[1])),(p[1]-q[1])*111)
        if d>=km: out.append(p)
    if out[-1]!=pts[-1]: out.append(pts[-1])
    return out
# ── граница 1939 г. с севера на юг ──
PET=[(32.20,69.90),(31.20,69.45),(30.20,69.00),(29.30,68.62),(28.69,68.18)]                      # Петсамо — СССР (диагональ)
mod1=seg(chain,(28.69,68.18),(29.65,67.82))                                                      # современная граница до Салла
SAL=[(30.05,67.80),(30.55,67.42),(30.78,66.98),(30.55,66.50),(29.95,66.20)]                      # выступ Салла (уступлен в 1940)
mod2=seg(chain,(29.88,66.13),(31.52,62.94))                                                      # современная граница до Ильомантси
LAD=[(32.55,62.78),(33.00,62.40),(33.10,62.00),(32.85,61.55),(32.55,61.10)]                      # Ладожская Карелия (Суоярви, Салми) — восточная граница
LAK=[(32.0,60.95),(31.45,60.75),(31.0,60.60)]                                                    # через воду Ладоги
ISB=[(30.80,60.50),(30.62,60.43),(30.45,60.36),(30.30,60.30),(30.15,60.22),(30.03,60.16),(29.98,60.10)]  # Карельский перешеек — граница у Райаёки/Белоострова
B39=thin(list(PET))+thin(mod1)[1:]+SAL+thin(mod2)[1:]+LAD+LAK+ISB
# новая граница 1940–41: Петсамо возвращён Финляндии → диагональ PET, затем современная граница на юг (мелкое прореживание — совпадает с краем зон)
i0=near(chain,28.69,68.18)
tail=chain[i0:] if chain[-1][1]<chain[0][1] else chain[:i0+1][::-1]
NEWB=thin(list(PET),9.0)+thin(tail,1.2)[1:]
# отметки секторов (индексы в B39)
def bi(lon,lat): return min(range(len(B39)),key=lambda i:(B39[i][0]-lon)**2+((B39[i][1]-lat)*2)**2)
# ── зоны (полигоны): внутренность заходит в Финляндию/море — обрезаются по суше СССР в браузере ──
P_PET=[(32.2,70.6)]+PET+[(27.0,68.18),(27.0,70.6)]
P_SAL=[(29.65,67.82)]+SAL+[(29.88,66.13),(28.0,66.13),(28.0,67.82)]
P_LAD=[(29.9,60.045)]+ISB[::-1]+LAK[::-1]+LAD[::-1]+[(31.52,62.94),(30.9,63.4),(26.0,63.4),(26.0,59.98),(29.0,59.98),(29.3,60.045)]   # южный край идёт по воде севернее Кронштадта: южный берег залива не входит
# аренда Ханко: прямоугольник, режется по суше Финляндии
HANKO=[(22.55,59.70),(23.30,59.70),(23.30,59.95),(22.55,59.95)]
# линия Маннергейма (схематично)
MANN=[(28.42,60.36),(28.62,60.50),(29.00,60.52),(29.40,60.57),(29.68,60.72),(29.92,60.98),(30.42,61.12)]
# ── фронт по фазам: сдвиг вдоль нормали вглубь Финляндии (км); на Перешейке задаём руками ──
def km2ll(lat,dx,dy): return dx/(111.32*math.cos(math.radians(lat))), dy/110.57
def normal_into_fin(pts,i):
    a=pts[max(0,i-1)]; b=pts[min(len(pts)-1,i+1)]
    tx=(b[0]-a[0])*math.cos(math.radians(pts[i][1])); ty=(b[1]-a[1])   # направление «на юг по границе»
    L=math.hypot(tx,ty) or 1
    tx,ty=tx/L,ty/L
    return (ty,-tx)   # правая сторона при движении на юг = запад = Финляндия
def bump(i,c,w): return math.exp(-((i-c)/w)**2)
# индексы центров секторов
n=len(B39)
ic=dict(pet=bi(30.4,69.25),sal=bi(30.78,66.95),suo=bi(29.7,65.1),kuh=bi(30.3,63.85),ilo=bi(31.4,62.95),kol=bi(33.0,62.3),lad=bi(32.9,61.6))
iIsth=bi(30.80,60.50)   # с этого индекса — Перешеек (ручные фронты)
LAKI=[i for i,p in enumerate(B39) if p in LAK]
def depth(i,ph):
    if i in LAKI: return 0
    # глубина продвижения, км, по фазам 1..3
    P={ 1:dict(pet=60,sal=75,suo=48,kuh=38,ilo=10,kol=22,lad=62),
        2:dict(pet=60,sal=75,suo=12,kuh=14,ilo=10,kol=30,lad=45),
        3:dict(pet=55,sal=75,suo=10,kuh=14,ilo=10,kol=38,lad=70)}[ph]
    W=dict(pet=3.0,sal=3.2,suo=2.6,kuh=2.2,ilo=2.0,kol=2.8,lad=3.4)
    v=0
    for k,c in ic.items(): v=max(v,P[k]*bump(i,c,W[k]))
    return v
# Перешеек: фронт вручную (с севера на юг: от Ладоги к заливу)
ISTH={1:[(30.40,61.12),(29.92,60.98),(29.68,60.72),(29.40,60.57),(29.00,60.52),(28.62,60.50),(28.42,60.37)],
      2:[(30.42,61.14),(29.92,60.98),(29.68,60.74),(29.40,60.59),(29.00,60.53),(28.60,60.48),(28.40,60.36)],
      3:[(30.50,61.40),(30.10,61.20),(29.60,61.00),(29.10,60.86),(28.70,60.80),(28.30,60.70),(28.05,60.55)]}
# Число вершин Перешейка в B39 после iIsth: ISB (7 точек) — сопоставляем по индексам порциями
isb_idx=list(range(bi(*ISB[0]),n))
def front(ph):
    out=[]
    k=0
    for i,p in enumerate(B39):
        if i<iIsth:
            d=depth(i,ph) if ph>0 else 0
            nx,ny=normal_into_fin(B39,i)
            dx,dy=km2ll(p[1],nx*d,ny*d)
            out.append((p[0]+dx,p[1]+dy))
        else:
            out.append(p)   # заменим ниже
    # Перешеек: заменяем вершины ISB на интерполяцию ISTH[ph] (по числу точек)
    m=len(isb_idx); src=ISTH[ph] if ph>0 else None
    for j,i in enumerate(isb_idx):
        if ph==0: out[i]=B39[i]; continue
        u=j/(m-1)*(len(src)-1); a=int(u); f=u-a; b=min(a+1,len(src)-1)
        out[i]=(src[a][0]+(src[b][0]-src[a][0])*f, src[a][1]+(src[b][1]-src[a][1])*f)
    return out
F=[front(k) for k in range(4)]
# проверка: в районе Перешейка ISB вершины в B39 после iIsth, но порядок — Ладога→залив
res=dict(NEWB=NEWB,LAKI=[min(LAKI),max(LAKI)],B39=B39,P_PET=P_PET,P_SAL=P_SAL,P_LAD=P_LAD,HANKO=HANKO,MANN=MANN,F=F,n=len(B39),iIsth=iIsth)
def r(v): return [round(v[0],3),round(v[1],3)]
def rl(L): return [r(p) for p in L]
ts='// СГЕНЕРИРОВАНО scripts/prep/front_gen.py — не править вручную\n'
ts+='export type LL = [number, number];\n'
for nm in ('B39','NEWB','P_PET','P_SAL','P_LAD','HANKO','MANN'):
    ts+=f'export const {nm}: LL[] = {json.dumps(rl(res[nm]),separators=(",",":"))};\n'
ts+=f'export const LAK_I: [number, number] = {json.dumps([min(LAKI),max(LAKI)])};\n'
ts+='export const FRONT_PH: LL[][] = '+json.dumps([rl(f) for f in F],separators=(',',':'))+';\n'
open('front.ts','w').write(ts)
print('B39 vertices',len(B39),'iIsth',iIsth)
print({k:bi(*v) for k,v in dict(pet=(30.4,69.25),sal=(30.78,66.95),suo=(29.7,65.1)).items()})
json.dump(res,open('front.json','w'))
