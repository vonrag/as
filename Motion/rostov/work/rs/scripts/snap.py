# подтянуть начала/концы интерполированных слов к границам пауз (silencedetect −38 дБ)
import json,re,subprocess,sys
wav=sys.argv[1]
o=subprocess.run(['ffmpeg','-v','info','-i',wav,'-af','silencedetect=n=-38dB:d=0.15','-f','null','-'],capture_output=True,text=True).stderr
ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
S=list(zip(ss,se))
W=json.load(open('src/audio-words.json')); n=0
for i,w in enumerate(W):
    for a,b in S:
        if a-0.02<=w['s']<b-0.05 and w['e']>b: w['s']=round(b,3); n+=1
        if a+0.05<w['e']<=b+0.02 and w['s']<a: w['e']=round(a,3); n+=1
# граница слов, ближайшая к паузе, садится на саму паузу
for a,b in S:
    if b-a<0.22: continue
    m=(a+b)/2; k=min(range(len(W)-1),key=lambda i:min(abs(W[i]['e']-m),abs(W[i+1]['s']-m)))
    if min(abs(W[k]['e']-m),abs(W[k+1]['s']-m))<0.75 and W[k]['s']<a-0.05 and W[k+1]['e']>b+0.05: W[k]['e']=round(a,3); W[k+1]['s']=round(b,3); n+=1
json.dump(W,open('src/audio-words.json','w'),ensure_ascii=False); print('snapped',n)
# ручные поправки по паузам: ASR сдвинул границу фраз «…своим городом. | Утром…»
F={'городом.':(97.80,98.14),'Утром':(98.56,98.99),'первого':(42.42,42.70)}
for w in W:
    if w['w'] in F and abs(w['s']-F[w['w']][0])<1.0: w['s'],w['e']=F[w['w']]
for a,b in zip(W,W[1:]):
    if a['e']>b['s']: a['e']=b['s']
json.dump(W,open('src/audio-words.json','w'),ensure_ascii=False)
