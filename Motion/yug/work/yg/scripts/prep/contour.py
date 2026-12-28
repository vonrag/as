# контуры по растру: сглаживание, marching squares, упрощение Дугласа — Пекера
import numpy as np
def blur(F):
    for ax in (0,1):
        G=np.pad(F,[(1,1) if i==ax else (0,0) for i in range(2)],mode='edge'); s=[slice(None)]*2
        a=[list(s),list(s),list(s)]; a[0][ax]=slice(0,-2); a[1][ax]=slice(1,-1); a[2][ax]=slice(2,None); F=(G[tuple(a[0])]+2*G[tuple(a[1])]+G[tuple(a[2])])/4
    return F
def contours(F):
    B=F>0.5; cfg=(B[:-1,:-1]*8+B[:-1,1:]*4+B[1:,1:]*2+B[1:,:-1]*1).astype(np.int8); ys,xs=np.nonzero((cfg>0)&(cfg<15)); print('клеток контура',len(ys))
    # рёбра клетки: T,R,B,L; суша слева по ходу
    SEG={1:[('L','B')],2:[('B','R')],3:[('L','R')],4:[('R','T')],5:[('L','T'),('R','B')],6:[('B','T')],7:[('L','T')],8:[('T','L')],9:[('T','B')],10:[('T','R'),('B','L')],11:[('T','R')],12:[('R','L')],13:[('R','B')],14:[('B','L')]}
    nxt={}
    for y,x in zip(ys.tolist(),xs.tolist()):
        for a,b in SEG[int(cfg[y,x])]:
            k=lambda e:{'T':(0,y,x),'B':(0,y+1,x),'L':(1,y,x),'R':(1,y,x+1)}[e]
            nxt.setdefault(k(a),[]).append(k(b))
    def pt(e):  # точка пересечения уровня 0,5
        t,y,x=e
        a=F[y,x]; b=F[y,x+1] if t==0 else F[y+1,x]; u=(0.5-a)/(b-a); return (float(x+u),float(y)) if t==0 else (float(x),float(y+u))
    rings=[]
    while nxt:
        s=next(iter(nxt)); r=[s]; c=s
        while True:
            l=nxt[c]; n=l.pop(); 
            if not l: del nxt[c]
            if n==s: break
            r.append(n); c=n
        rings.append([pt(e) for e in r])
    return rings
area=lambda P:0.5*sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P)))
def dp(P,eps):
    n=len(P); K=np.zeros(n,bool); K[0]=K[-1]=True; st=[(0,n-1)]; Q=np.array(P)
    while st:
        a,b=st.pop()
        if b-a<2: continue
        d=Q[b]-Q[a]; L=np.hypot(*d); q=Q[a+1:b]-Q[a]; e=np.abs(q[:,0]*d[1]-q[:,1]*d[0])/L if L>1e-9 else np.hypot(q[:,0],q[:,1]); i=int(e.argmax())
        if e[i]>eps: i+=a+1; K[i]=True; st+=[(a,i),(i,b)]
    return [P[i] for i in np.nonzero(K)[0]]
