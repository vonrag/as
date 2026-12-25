import json,re,difflib,sys
sc='/tmp/claude-0/s/165051780729/scratchpad/'
T=open('../../voice-text-en.txt',encoding='utf-8').read()
S=[{'w':w} for w in T.split() if re.search(r'[A-Za-z0-9]',w)]   # отображаемые токены («Fifty-eight» — один токен)
A=json.load(open(sc+'asr_vne.json'))
norm=lambda w:re.sub(r'[^0-9a-z]','',w.lower())
# для сопоставления дефисные слова раскладываем на части
sub=[]  # (токен, часть)
for i,x in enumerate(S):
    parts=[p for p in re.split(r'[-–—]',x['w']) if norm(p)]
    for p in parts: sub.append((i,norm(p)))
a=[p for _,p in sub]; b=[norm(x['w']) for x in A]
# ASR мог разбить «58,000» и т.п.: пустые нормы убираем
Ak=[x for x in A if norm(x['w'])]; b=[norm(x['w']) for x in Ak]
sm=difflib.SequenceMatcher(None,a,b,autojunk=False)
st=[None]*len(a); en=[None]*len(a); n=0
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        st[blk.a+k]=Ak[blk.b+k]['s']; en[blk.a+k]=Ak[blk.b+k]['e']; n+=1
print('точных совпадений',n,'из',len(a))
audio_end=Ak[-1]['e']
i=0
while i<len(a):
    if st[i] is None:
        j=i
        while j<len(a) and st[j] is None: j+=1
        t0=en[i-1] if i>0 else 0.0
        t1=st[j] if j<len(a) else audio_end
        wt=[len(a[k])+1 for k in range(i,j)]; tot=sum(wt); t=t0
        for k,w in zip(range(i,j),wt):
            d=(t1-t0)*w/tot; st[k]=t; en[k]=t+d; t+=d
        i=j
    else: i+=1
# сворачиваем части в токены
ts=[None]*len(S); te=[None]*len(S); mt=[True]*len(S)
for k,(ti,_) in enumerate(sub):
    if ts[ti] is None: ts[ti]=st[k]
    te[ti]=en[k]
exact=[False]*len(S)
mm=set()
for blk in sm.get_matching_blocks():
    for k in range(blk.size): mm.add(blk.a+k)
for ti in range(len(S)):
    ks=[k for k,(t,_) in enumerate(sub) if t==ti]
    exact[ti]=all(k in mm for k in ks)
out=[];prev=0
for i in range(len(S)):
    s=max(ts[i],prev); e=max(te[i],s+0.08); out.append({'w':S[i]['w'],'s':round(s,3),'e':round(e,3),**({} if exact[i] else {'i':1})}); prev=e
for i in range(len(out)-1):
    g=out[i+1]['s']-out[i]['e']
    if 0<g<0.25: out[i]['e']=out[i+1]['s']
# подтягиваем границы слов к реальной тишине (ASR прикрепляет паузу к следующему слову)
import subprocess
log=subprocess.run(['ffmpeg','-v','info','-i',sc+'vn_en_voice.wav','-af','silencedetect=noise=-38dB:d=0.15','-f','null','-'],capture_output=True,text=True).stderr
sil=[];st0=None
for l in log.splitlines():
    m=re.search(r'silence_start: ([\d.]+)',l)
    if m: st0=float(m.group(1))
    m=re.search(r'silence_end: ([\d.]+)',l)
    if m and st0 is not None: sil.append((st0,float(m.group(1)))); st0=None
snapped=0
for i,w in enumerate(out):
    for a0,b0 in sil:
        if a0-0.05<=w['s']<b0-0.02 and b0-w['s']<2.0 and b0<w['e']-0.05:
            w['s']=round(b0,3); snapped+=1; break
    for a0,b0 in sil:
        if w['s']+0.05<a0<w['e']-0.02 and i+1<len(out) and out[i+1]['s']>=a0:
            w['e']=round(a0,3); break
for i in range(len(out)-1):
    if out[i]['e']>out[i+1]['s']: out[i]['e']=out[i+1]['s']
print('подтянуто к тишине',snapped)
FIX={}
for i,(a0,a1) in FIX.items(): out[i]['s']=a0; out[i]['e']=a1
json.dump(out,open('src/audio-words.json','w'),ensure_ascii=False)
print('слов',len(out),'точных',sum(exact),'конец речи',out[-1]['e'])
print('длинные слова',[(out[i]['w'],round(out[i]['e']-out[i]['s'],2)) for i in range(len(out)) if out[i]['e']-out[i]['s']>1.4])
print('неточные',[out[i]['w'] for i in range(len(out)) if not exact[i]])
