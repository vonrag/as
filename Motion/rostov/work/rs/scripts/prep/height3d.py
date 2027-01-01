# данные для объёмной сцены: высоты (16 бит в R,G), море/третьи страны/затенение (R,G,B) и процедурные текстуры материалов
import os, sys, json, math, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
from rsgeo import *
D=os.environ.get('VZDATA','/tmp/claude-0/s/165051780729/scratchpad/ygdata'); HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.abspath(HERE+'/../../public/gl'); os.makedirs(OUT,exist_ok=True)
# имя: lon0 lon1 lat0 lat1 zoom ширина q(ступеней на метр) размытие усиление(для теней)
S={'ov':(*OV[:4],7,2048,0.5,1,10),'ue':(*BOX['ue'][:4],9,1536,1,1,13),'rb':(*BOX['rb'][:4],11,1536,3,1,14),'rc':(*BOX['rc'][:4],12,1200,4,2,7)}
def blur(a,n,it=1):
    for _ in range(it):
        for ax in (0,1):
            p=np.concatenate([np.repeat(np.take(a,[0],ax),n,ax),a,np.repeat(np.take(a,[-1],ax),n+1,ax)],ax); c=np.cumsum(p,ax,dtype=np.float64)
            k=2*n+1; a=((np.take(c,range(k,k+a.shape[ax]),ax)-np.take(c,range(0,a.shape[ax]),ax))/k).astype(np.float32)
    return a
def box(k):
    lo0,lo1,la0,la1,z,OW,q,bl,ex=S[k]; bx,by=proj(lo0,la1); x1,y1=proj(lo1,la0); bw,bh=x1-bx,y1-by; R=OW/bw; OH=int(round(bh*R)); N=2**z*256
    tx0,ty1=tile_xy(lo0,la0,z); tx1,ty0=tile_xy(lo1,la1,z); X0,X1,Y0,Y1=int(tx0),int(tx1),int(ty0),int(ty1); mos=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),np.float32)
    for x in range(X0,X1+1):
        for y in range(Y0,Y1+1):
            f=f'{D}/z{z}/t_{x}_{y}.png'
            if not os.path.exists(f): print('нет тайла',f); continue
            a=np.asarray(Image.open(f).convert('RGB'),np.float32); mos[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    xs=bx+(np.arange(OW)+.5)/R; ys=by+(np.arange(OH)+.5)*bh/OH; pxu=(CLON+np.degrees((xs-MAP_W/2)/KS)+180)/360*N-X0*256; m=mer(CLAT)-(ys-MAP_H/2)/KS; pyv=(1-m/math.pi)/2*N-Y0*256
    ratio=max(1,int((pxu[1]-pxu[0])/1.3)); mos=blur(mos,ratio) if ratio>1 else mos
    px=np.clip(pxu,0,mos.shape[1]-1.001); py=np.clip(pyv,0,mos.shape[0]-1.001); xx=px.astype(int); yy=py.astype(int); fx=(px-xx).astype(np.float32)[None]; fy=(py-yy).astype(np.float32)[:,None]
    E=mos[np.ix_(yy,xx)]*(1-fx)*(1-fy)+mos[np.ix_(yy,xx+1)]*fx*(1-fy)+mos[np.ix_(yy+1,xx)]*(1-fx)*fy+mos[np.ix_(yy+1,xx+1)]*fx*fy
    E=blur(np.clip(E,-60,5600),bl,2)
    # море: суша Natural Earth, те же контуры, что и на плоской карте
    G=json.load(open(HERE+'/../../src/geodata.json'))['countries']
    def mask(polys):
        im=Image.new('L',(OW*2,OH*2),0); d=ImageDraw.Draw(im)
        for poly in polys:
            for i,ring in enumerate(poly): d.polygon([((proj(*p)[0]-bx)*R*2,(proj(*p)[1]-by)*OH/bh*2) for p in ring],fill=0 if i else 255)
        return np.asarray(im.resize((OW,OH),Image.BOX),np.float32)/255
    land=mask(G['L']); third=mask(G['T']); sea=blur(1-land,3,3); E=np.where(land<0.5,0,np.maximum(E,0.0))
    # затенение: горизонт в сторону солнца (северо-запад, 26°) + раскрытость неба
    upx=R/1150*ex; H=blur(E,1)*upx; sh=np.zeros_like(H); az=math.radians(305); dx,dy=math.sin(az),-math.cos(az)
    def shift(a,ox,oy): return np.roll(a,(-int(round(oy)),-int(round(ox))),(0,1))
    for i in range(1,36): dist=i*1.6; sh=np.maximum(sh,(shift(H,dx*dist,dy*dist)-H)/dist)
    sun=1-np.clip((sh-math.tan(math.radians(20)))/0.28,0,1); ao=np.zeros_like(H)
    for a in range(8):
        an=a*math.pi/4; hh=np.zeros_like(H)
        for d in (2,5,10,18): hh=np.maximum(hh,(shift(H,math.cos(an)*d,math.sin(an)*d)-H)/d)
        ao+=1-hh/np.sqrt(1+hh*hh)
    ao/=8; shade=blur((0.35+0.65*sun)*ao**1.3,1)
    # у края карты затенение считать не по чему — плавно сводим к среднему
    ex_=np.minimum(np.arange(OW),np.arange(OW)[::-1])/OW; ey_=np.minimum(np.arange(OH),np.arange(OH)[::-1])/OH; em=np.clip(np.minimum(ex_[None],ey_[:,None])/0.045,0,1); em=em*em*(3-2*em); shade=shade*em+0.86*(1-em)
    v=np.round((E+200)*q).astype(np.uint32); Image.fromarray(np.dstack([v>>8,v&255,np.zeros_like(v)]).astype(np.uint8)).save(f'{OUT}/h_{k}.png',optimize=True)
    Image.fromarray((np.dstack([sea,third,shade])*255+.5).clip(0,255).astype(np.uint8)).save(f'{OUT}/w_{k}.png')
    return k,dict(x=bx,y=by,w=bw,h=bh,W=OW,H=OH,q=q),float(E.min()),float(E.max())
# ── процедурные бесшовные текстуры: спектральный шум (периодичен сам по себе) + ячейки Вороного ──
def spec(n,lo,hi,beta,seed,ang=None,an=1.0):
    r=np.random.default_rng(seed); f=np.fft.fft2(r.standard_normal((n,n))); u=np.fft.fftfreq(n)*n; X,Y=np.meshgrid(u,u)
    if ang is not None: c,s=math.cos(ang),math.sin(ang); X,Y=(X*c+Y*s)*an,(-X*s+Y*c)
    k=np.hypot(X,Y); k[0,0]=1; w=k**(-beta/2)*(k>=lo)*np.exp(-(k/hi)**2); w[0,0]=0; a=np.real(np.fft.ifft2(f*w)); return ((a-a.mean())/a.std()).astype(np.float32)
def worley(n,cells,seed):
    r=np.random.default_rng(seed); p=(np.stack(np.meshgrid(np.arange(cells),np.arange(cells)),-1)+r.random((cells,cells,2))*0.92)/cells*n
    yy,xx=np.mgrid[0:n,0:n]; f1=np.full((n,n),1e9,np.float32); f2=f1.copy(); cs=n/cells; ci=(xx/cs).astype(int); cj=(yy/cs).astype(int)
    for a in range(-2,3):
        for b in range(-2,3):
            q=p[(cj+a)%cells,(ci+b)%cells]; ddx=np.abs(xx-q[...,0]); ddy=np.abs(yy-q[...,1]); ddx=np.minimum(ddx,n-ddx); ddy=np.minimum(ddy,n-ddy); d=np.hypot(ddx,ddy).astype(np.float32)
            f2=np.where(d<f1,f1,np.minimum(f2,d)); f1=np.minimum(f1,d)
    return f1/cs,f2/cs
def tex(_):
    n=512; sv=lambda a,nm: Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{nm}.png')
    # шум и его производные: R — высота, G,B — наклоны
    a=spec(n,3,40,2.6,5); a=a/np.abs(a).max(); gx=(np.roll(a,-1,1)-np.roll(a,1,1))/2*n/(2*math.pi)/12; gy=(np.roll(a,-1,0)-np.roll(a,1,0))/2*n/(2*math.pi)/12; print('наклоны',np.abs(gx).max()); sv(np.dstack([a*.5+.5,gx*.5+.5,gy*.5+.5]),'noise')
    # степь: сухая трава, проплешины земли
    base=spec(n,2,30,2.2,11); tuft=spec(n,24,200,0.6,12); st=spec(n,20,220,0.8,13,0.6,3.0); f1,f2=worley(n,40,14); v=np.clip(0.52+0.10*base+0.11*tuft+0.07*st-0.22*np.clip(0.42-f1,0,1),0,1); soil=np.clip(base*0.6+0.2,0,1)[...,None]
    sv((np.dstack([v*1.02,v*0.93,v*0.66])*(1-soil*.55)+np.dstack([v*0.70,v*0.52,v*0.36])*soil*.55),'m_steppe')
    # склон: глина и камень, слои и трещины
    y=np.arange(n)[:,None]/n; warp=spec(n,1,12,2.4,21); lay=0.5+0.5*np.sin(2*math.pi*(9*y+0.16*warp))*0.6+0.12*spec(n,4,60,1.6,22); f1,f2=worley(n,14,23); g1,g2=worley(n,37,24); cr=np.clip((f2-f1)/0.10,0,1)*0.6+np.clip((g2-g1)/0.14,0,1)*0.4; v=np.clip((0.34+0.30*lay)*(0.45+0.55*cr)+0.05*spec(n,40,230,0.4,25),0,1)
    sv(np.dstack([v*1.08,v*0.90,v*0.72]),'m_rock')
    # снег: заструги и искры
    s1=spec(n,3,60,1.7,31,0.5,3.4); s2=spec(n,60,250,0.0,32); v=np.clip(0.83+0.055*s1+0.025*s2,0,1); sv(np.dstack([v*0.95,v*0.985,np.clip(v*1.05,0,1)]),'m_snow')
    # лёд: R — трещины, G — мутность, B — мелкий иней
    f1,f2=worley(n,7,41); g1,g2=worley(n,19,42); w=0.02*spec(n,3,30,2,43); cr=np.clip(1-(f2-f1+w)/0.035,0,1)+0.55*np.clip(1-(g2-g1+w)/0.045,0,1); sv(np.dstack([np.clip(cr,0,1),0.5+0.17*spec(n,2,24,2.2,44),0.5+0.16*spec(n,40,240,0.2,45)]),'m_ice')
    return 'текстуры'
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        t=ex.submit(tex,0); res=list(ex.map(box,S)); print(t.result())
    for r in res: print(r)
    json.dump({r[0]:r[1] for r in res},open(HERE+'/../../src/gl/boxes.json','w'))
