import json, math, numpy as np
from PIL import Image, ImageDraw
from collections import deque
S='/tmp/claude-0/s/165051780729/scratchpad/'
B=json.load(open(S+'oahu_boxes.json'))['ph']; U=2200
im=Image.open(S+'ph_detail.png'); A=np.array(im)[...,3]>127; H,W=A.shape
seed=(1231,873)
seen=np.zeros_like(A); q=deque([seed]); seen[seed]=True
while q:
    y,x=q.popleft()
    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
        yy,xx=y+dy,x+dx
        if 0<=yy<H and 0<=xx<W and A[yy,xx] and not seen[yy,xx]: seen[yy,xx]=True; q.append((yy,xx))
ys,xs=np.where(seen); print('ford bbox x',xs.min(),xs.max(),'y',ys.min(),ys.max(),'km2',seen.sum()*36e-6)
# east boundary
rows=range(ys.min(),ys.max()+1)
xe=np.array([np.where(seen[y])[0].max() if seen[y].any() else -1 for y in rows],dtype=float)
ymin=ys.min()
# сглаживание
k=7; xe_s=np.convolve(np.pad(xe,(k,k),mode='edge'),np.ones(2*k+1)/(2*k+1),mode='valid')
# берег от самой восточной точки на юг
i0=int(np.argmax(xe_s)); print('NE-most row',ymin+i0,xe_s[i0])
pts=[(xe_s[i],ymin+i) for i in range(i0,len(xe_s))]
arc=[0.0]
for a,b in zip(pts,pts[1:]): arc.append(arc[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
arc=np.array(arc)
def at(sv):
    sv=max(0,min(arc[-1],sv)); i=int(np.searchsorted(arc,sv)); i=max(1,min(len(pts)-1,i))
    t=(sv-arc[i-1])/max(1e-9,arc[i]-arc[i-1]); x=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t; y=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t
    dx=pts[min(i+3,len(pts)-1)][0]-pts[max(i-4,0)][0]; dy=pts[min(i+3,len(pts)-1)][1]-pts[max(i-4,0)][1]
    L=math.hypot(dx,dy); tx,ty=dx/L,dy/L; nx,ny=ty,-tx  # нормаль: на восток (вправо от направления «на юг»)
    if nx<0: nx,ny=-nx,-ny
    return x,y,tx,ty,nx,ny
# Аризона: точка мемориала
mem=((817.7599277-B['x'])*U,(522.4335864-B['y'])*U); print('memorial px',mem)
# найдём параметр дуги, ближайший к мемориалу
best=min(range(len(pts)),key=lambda i:(pts[i][0]-mem[0])**2+(pts[i][1]-mem[1])**2); sA=arc[best]; print('arizona arc',sA,'shore pt',pts[best])
off=19  # px от берега (~110 м)
ships={}
def place(name,ds,out=0):
    x,y,tx,ty,nx,ny=at(sA+ds); o=off+out
    ships[name]=dict(x=x+nx*o,y=y+ny*o,ang=math.degrees(math.atan2(ty,tx)))
place('Nevada',-46); place('Arizona',0); place('Tennessee',46); place('Maryland',92); place('California',138)
place('Vestal',0,24); place('WestVirginia',46,24); place('Oklahoma',92,24)
ships['Arizona']['x'],ships['Arizona']['y']=mem
print(json.dumps(ships,indent=0))
json.dump(dict(ships=ships,shore=[(float(a),float(b)) for a,b in pts[::6]],B=B),open(S+'ph_ships.json','w'))
# отладочная картинка
bg=Image.new('RGBA',im.size,(20,32,58,255)); bg.alpha_composite(im); d=ImageDraw.Draw(bg)
for n,s in ships.items():
    L=32; a=math.radians(s['ang']); dx,dy=math.cos(a)*L/2,math.sin(a)*L/2
    d.line([(s['x']-dx,s['y']-dy),(s['x']+dx,s['y']+dy)],fill=(255,255,255),width=9); d.text((s['x']+14,s['y']-6),n,fill=(255,255,0))
bg.crop((600,1000,1300,1500)).resize((1400,1000),Image.LANCZOS).convert('RGB').save(S+'ph_ships_dbg.png')
