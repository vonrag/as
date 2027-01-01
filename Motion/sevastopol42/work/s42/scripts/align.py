import json,re,difflib,sys
sc='/tmp/claude-0/s/165051780729/scratchpad/'
T=open('../../voice-text.txt',encoding='utf-8').read()
S=[{'w':w} for w in T.split() if re.search(r'[A-Za-zА-Яа-яЁё0-9]',w)]   # тире отдельно не озвучиваются
A0=json.load(open(sc+'asr_s42c.json'))
# числа ASR пишет цифрами: раскладываем на слова пропорционально длине
NUM={'250':'двести пятьдесят','30':'тридцатое','41':'сорок первого','20':'двадцати','54':'пятьдесят четвёртая','9':'девятого','17':'семнадцатого','50':'пятьдесят','60':'шестьдесят','16':'шестнадцать','200':'двести','600':'шестьсот','7':'семь','13':'тринадцатого','365':'триста шестьдесят пятой','29':'двадцать девятое','4':'четвёртого','28':'двадцать восьмого'}
ORD={'30-й':'тридцатой','54-я':'пятьдесят четвёртая','41-го':'сорок первого','13-го':'тринадцатого','365-й':'триста шестьдесят пятой'}
A=[]; seen7=0
for w in A0:
    k=w['w'].strip('.,:;!?«»"–— '); r=ORD.get(k) or NUM.get(k)
    if k in('7',) : seen7+=1; r='семь' if seen7==1 else 'седьмого'
    if k=='сходу': r='с ходу'
    if not r or (w['w'].startswith('-')): 
        if k: A.append(w)
        continue
    ps=r.split(); tot=sum(len(x)+1 for x in ps); q=w['s']
    for x in ps: d=(w['e']-w['s'])*(len(x)+1)/tot; A.append({'w':x,'s':q,'e':q+d}); q+=d
norm=lambda w:re.sub(r'[^0-9a-zа-яё]','',w.lower().replace('ё','е'))
a=[norm(x['w']) for x in S]; b=[norm(x['w']) for x in A]
sm=difflib.SequenceMatcher(None,a,b,autojunk=False)
st=[None]*len(a); en=[None]*len(a); n=0
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        st[blk.a+k]=A[blk.b+k]['s']; en[blk.a+k]=A[blk.b+k]['e']; n+=1
# fuzzy fill: unmatched script words inside gaps map to ASR words proportionally
print('точных совпадений',n,'из',len(a))
matched=[x is not None for x in st]
# interpolate gaps using known neighbours, distributing by char weight
audio_end=A[-1]['e']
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
out=[]
prev=0
for i in range(len(a)):
    s=max(st[i],prev); e=max(en[i],s+0.08); out.append({'w':S[i]['w'],'s':round(s,3),'e':round(e,3),**({} if matched[i] else {'i':1})}); prev=e
# close tiny gaps inside sentences: end of word = max(e, next start if gap<0.25)
for i in range(len(out)-1):
    g=out[i+1]['s']-out[i]['e']
    if 0<g<0.25: out[i]['e']=out[i+1]['s']

FIX={}   # ручные поправки по огибающей звука (индекс слова → (начало, конец)), если ASR слил слова через паузу
for i,(a0,a1) in FIX.items(): out[i]['s']=a0; out[i]['e']=a1
json.dump(out,open('src/audio-words.json','w'),ensure_ascii=False)
print('конец речи',out[-1]['e'])
bad=[(S[i]['w'],round(out[i]['e']-out[i]['s'],2)) for i in range(len(out)) if out[i]['e']-out[i]['s']>1.6]
print('длинные слова',bad)
