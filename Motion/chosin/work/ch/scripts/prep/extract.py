# шаги: land | lake | road → данные для pack.py
from extract_lib import *
step=sys.argv[1]
if step=='land':
    m,ox,oy=mosaic(9,*RBOX['ov'][:4]); land=ringsOf(m>0.5,ox,oy,9,60,0.7); print('land rings',len(land),sum(map(len,land)))
    json.dump(land,open(SC+'chdata/land.json','w'),separators=(',',':'))
if step=='lake':
    m,ox,oy=mosaic(12,*RBOX['rd'][:4]); M=lakemask(m,ox,oy); r=ringsOf(M,ox,oy,12,400,0.6,3); r.sort(key=len,reverse=True); print('lake',len(r),[len(q) for q in r],int(M.sum()))
    json.dump(r[:1],open(SC+'chdata/lake.json','w'),separators=(',',':'))
if step=='road':
    m,ox,oy=mosaic(12,*RBOX['rd'][:4]); M=lakemask(m,ox,oy); F=2
    H,W=(m.shape[0]//F)*F,(m.shape[1]//F)*F; E=m[:H,:W].reshape(H//F,F,W//F,F).mean((1,3)); Wt=M[:H,:W].reshape(H//F,F,W//F,F).max((1,3))|(E<1)
    mpp=156543.03*math.cos(math.radians(40.2))/4096*F; El=E.tolist(); Wl=Wt.tolist(); HH,WW=E.shape
    def g(ll): x,y=tile_xy(ll[0],ll[1],12); return (int((x*256-ox)/F),int((y*256-oy)/F))
    NB=[(1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.414),(1,-1,1.414),(-1,1,1.414),(-1,-1,1.414),(2,1,2.236),(1,2,2.236),(-2,1,2.236),(-1,2,2.236),(2,-1,2.236),(1,-2,2.236),(-2,-1,2.236),(-1,-2,2.236)]
    def route(a,b,g0=0.045):
        A,B=g(a),g(b); best={A:0}; par={}; q=[(0,A)]; done=set()
        while q:
            _,p=heapq.heappop(q)
            if p==B: break
            if p in done: continue
            done.add(p); x,y=p; e=El[y][x]; c0=best[p]
            for dx,dy,L in NB:
                X,Y=x+dx,y+dy
                if not(0<=X<WW and 0<=Y<HH) or Wl[Y][X]: continue
                sl=abs(El[Y][X]-e)/(L*mpp); c=c0+L*(1+(sl/g0)**2)
                if c<best.get((X,Y),1e18): best[(X,Y)]=c; par[(X,Y)]=p; heapq.heappush(q,(c+math.hypot(X-B[0],Y-B[1]),(X,Y)))
        P=[B]
        while P[-1]!=A: P.append(par[P[-1]])
        return P[::-1]
    def snap(ll,r=0.004):   # ближайшая точка дна долины
        cx,cy=g(ll); R=int(r*4096*256/360/F); bx=min(((El[y][x],x,y) for y in range(max(0,cy-R),min(HH,cy+R)) for x in range(max(0,cx-R),min(WW,cx+R)) if not Wl[y][x])); return (bx[1],bx[2])
    R={'msr':[(127.62,39.835),(127.54,39.915),(127.46,39.985),(127.385,40.075),(127.324,40.17),(127.30,40.284),(127.249,40.3838),(127.161,40.3938),(127.115,40.478)],
       'east':[(127.249,40.3838),(127.279,40.43),(127.268,40.449),(127.262,40.489),(127.27,40.553)]}
    out={}
    for k,W_ in R.items():
        P=[]; idx=[0]
        for a,b in zip(W_,W_[1:]): P+=route(a,b)[(1 if P else 0):]; idx.append(len(P)-1)
        A=np.array(P,float); 
        for _ in range(3): A[1:-1]=(A[:-2]+2*A[1:-1]+A[2:])/4
        pts=[]; cuts=[]
        for i,(a,b) in enumerate(zip(idx,idx[1:])):
            q=dp(A[a:b+1],0.35); cuts.append(len(pts)); pts+=q.tolist()[(1 if i else 0):]
        cuts.append(len(pts)-1); cuts=[c if i==0 else (c-1 if i<len(cuts)-1 else c) for i,c in enumerate(cuts)]
        mp=[px2map((x+0.5)*F+ox,(y+0.5)*F+oy,12) for x,y in pts]; L=np.concatenate(([0],np.cumsum(np.hypot(*np.diff(np.array(mp),axis=0).T))))
        km=6371*math.cos(math.radians(40.2))/KS; print(k,len(pts),'км',round(L[-1]*km,1),'миль',round(L[-1]*km/1.609,1),[round(float(L[c]*km/1.609),1) for c in cuts])
        if k=='msr':   # мост стоит на самой дороге: ближайшая точка к 40.232 с. ш., 127.296 в. д.
            b=proj(127.296,40.232); i=min(range(cuts[4],cuts[5]),key=lambda q:math.hypot(mp[q][0]-b[0],mp[q][1]-b[1])); cuts.insert(5,i); print('мост',px2ll((pts[i][0]+0.5)*F+ox,(pts[i][1]+0.5)*F+oy,12))
        out[k]={'p':[[round(a,3),round(b,3)] for a,b in mp],'cut':cuts}
    json.dump(out,open(SC+'chdata/road.json','w'),separators=(',',':'))
