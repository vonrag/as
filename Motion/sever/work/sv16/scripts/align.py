# слова текста ← тайминги распознавания (озвучка из четырёх частей)
import json,re,difflib,subprocess
sc='/tmp/claude-0/s/165051780729/scratchpad/'; M='../../materials/'
T=re.sub(r'(?m)^===.*$','',open('../../voice-text.txt',encoding='utf-8').read())
S=[w for w in T.split() if re.search(r'[A-Za-zА-Яа-яЁё0-9]',w)]
dur=lambda i: float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{M}p{i}.wav'],capture_output=True,text=True).stdout)
GAP=json.load(open('scripts/gaps.json'))   # пауза после каждой части, с
A=[]; off=0; OFF=[]
for i in range(1,5):
    OFF.append(round(off,3)); X=json.load(open(sc+f'asr_sv{i}.json'))
    for x in X: A.append({'w':x['w'],'s':x['s']+off,'e':x['e']+off,'p':i})
    off+=dur(i)+(GAP[i-1] if i<4 else 0)
print('начала частей',OFF,'всего',round(off,2))
norm=lambda w:re.sub(r'[^0-9a-zа-я]','',w.lower().replace('ё','е'))
a=[norm(x) for x in S]; b=[norm(x['w']) for x in A]
st=[None]*len(a); en=[None]*len(a); hard=[False]*len(a)
def spread(i1,i2,t0,t1):
    wt=[len(a[k])+1.5 for k in range(i1,i2)]; tot=sum(wt); t=t0
    for k,w in zip(range(i1,i2),wt): d=(t1-t0)*w/tot; st[k]=t; en[k]=t+d; t+=d
sm=difflib.SequenceMatcher(None,a,b,autojunk=False); diff=[]
for op,i1,i2,j1,j2 in sm.get_opcodes():
    if op=='equal':
        for k in range(i2-i1): st[i1+k]=A[j1+k]['s']; en[i1+k]=A[j1+k]['e']; hard[i1+k]=True
    else:
        diff.append((op,' '.join(S[i1:i2]),' '.join(x['w'] for x in A[j1:j2]),round(A[min(j1,len(A)-1)]['s'],1)))
        if op=='replace': spread(i1,i2,A[j1]['s'],A[j2-1]['e'])
for i in range(len(a)):
    if st[i] is None:
        j=i
        while j<len(a) and st[j] is None: j+=1
        t0,t1=(en[i-1] if i else 0),(st[j] if j<len(a) else off)
        if t1-t0<0.12*(j-i): spread(i,j+1,t0,en[j]) if en[j]-st[j]>0.3 else spread(i-1,j,st[i-1],t1)
        else: spread(i,j,t0,t1)
out=[]; prev=0
for i in range(len(a)):
    s=max(st[i],prev); e=max(en[i],s+0.08); out.append({'w':S[i],'s':round(s,3),'e':round(e,3),**({} if hard[i] else {'i':1})}); prev=e
json.dump(out,open('src/audio-words.json','w'),ensure_ascii=False)
print('слов',len(out),'точно',sum(hard),'конец',out[-1]['e'])
print('РАСХОЖДЕНИЯ'); [print(d) for d in diff]
print('длинные',[(x['w'],x['s'],round(x['e']-x['s'],2)) for x in out if x['e']-x['s']>1.5])
print('короткие',[(x['w'],x['s']) for x in out if x['e']-x['s']<0.09])
