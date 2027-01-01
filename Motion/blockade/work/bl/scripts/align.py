# слова текста ← тайминги распознавания (две части озвучки + дочитанный фрагмент)
import json,re,difflib
sc='/tmp/claude-0/s/165051780729/scratchpad/'; OFF=289.04
T=open('../../voice-text.txt',encoding='utf-8').read()
S=[w for w in T.split() if re.search(r'[A-Za-zА-Яа-яЁё0-9]',w)]
A=json.load(open(sc+'asr_lb1.json')); B=json.load(open(sc+'asr_lb2.json')); F=json.load(open(sc+'asr_frag.json')); F2=json.load(open(sc+'asr_frag2.json'))
i0=[k for k,x in enumerate(A) if x['w']=='сразу.'][0]+1; i1=[k for k,x in enumerate(A) if x['w']=='сентября' and x['s']>85][0]
f=[x for x in F if 82.05<x['s']<85.6 and x['w'] not in ('сентября',)]
A=A[:i0]+[x for x in F2 if x['e']<82.1]+f+A[i1:]
for x in B: x['s']+=OFF; x['e']+=OFF
A+=B
norm=lambda w:re.sub(r'[^0-9a-zа-яё]','',w.lower().replace('ё','е'))
a=[norm(x) for x in S]; b=[norm(x['w']) for x in A]
st=[None]*len(a); en=[None]*len(a); hard=[False]*len(a)
def spread(i1,i2,t0,t1):
    wt=[len(a[k])+1.5 for k in range(i1,i2)]; tot=sum(wt); t=t0
    for k,w in zip(range(i1,i2),wt): d=(t1-t0)*w/tot; st[k]=t; en[k]=t+d; t+=d
sm=difflib.SequenceMatcher(None,a,b,autojunk=False)
for op,i1,i2,j1,j2 in sm.get_opcodes():
    if op=='equal':
        for k in range(i2-i1): st[i1+k]=A[j1+k]['s']; en[i1+k]=A[j1+k]['e']; hard[i1+k]=True
    elif op=='replace': spread(i1,i2,A[j1]['s'],A[j2-1]['e'])
for i in range(len(a)):       # пропущенные слова: делят время с соседями
    if st[i] is None:
        j=i
        while j<len(a) and st[j] is None: j+=1
        t0,t1=en[i-1],st[j]
        if t1-t0<0.12*(j-i): spread(i,j+1,t0,en[j]) if en[j]-st[j]>0.3 else spread(i-1,j,st[i-1],t1)
        else: spread(i,j,t0,t1)
out=[]; prev=0
for i in range(len(a)):
    s=max(st[i],prev); e=max(en[i],s+0.08); out.append({'w':S[i],'s':round(s,3),'e':round(e,3),**({} if hard[i] else {'i':1})}); prev=e
json.dump(out,open('src/audio-words.json','w'),ensure_ascii=False)
print('слов',len(out),'точно',sum(hard),'конец',out[-1]['e'])
print('длинные',[(x['w'],x['s'],round(x['e']-x['s'],2)) for x in out if x['e']-x['s']>1.5])
print('короткие',[(x['w'],x['s']) for x in out if x['e']-x['s']<0.09])
