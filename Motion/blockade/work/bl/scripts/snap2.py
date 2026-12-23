# границы предложений — по самой длинной паузе рядом; первое слово — по началу звука
import json,re,subprocess,sys
o=subprocess.run(['ffmpeg','-v','info','-i',sys.argv[1],'-af','silencedetect=n=-38dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
S=list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)],[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]))
W=json.load(open('src/audio-words.json')); n=0
k=[i for i,w in enumerate(W) if w['w'].startswith('дня')][0]   # «Восемьсот семьдесят два дня» — от начала звука
t0,t1=S[0][1],W[k]['s'];
tot=sum(len(W[i]['w'])+1.5 for i in range(k)); t=t0
for i in range(k): d=(t1-t0)*(len(W[i]['w'])+1.5)/tot; W[i]['s']=round(t,3); W[i]['e']=round(t+d,3); t+=d
for i in range(len(W)-1):
    a,b=W[i],W[i+1]
    if re.search(r'[.?!:,]»?$',a['w']):
        c=[(y-x,x,y) for x,y in S if x>a['s']+0.08 and y<b['e']-0.05 and y-x>=0.2]
        if c:
            _,x,y=max(c)
            if abs(a['e']-x)>0.03 or abs(b['s']-y)>0.03: n+=1; a['e']=round(x,3); b['s']=round(y,3)
for i in range(len(W)-1):
    g=W[i+1]['s']-W[i]['e']
    assert g>-0.002,(i,W[i],W[i+1])
    if 0<g<0.25 and not re.search(r'[.?!:]»?$',W[i]['w']): W[i]['e']=W[i+1]['s']
W[-1]['e']=min(W[-1]['e'],round(S[-1][0],3))
json.dump(W,open('src/audio-words.json','w'),ensure_ascii=False); print('поправлено границ',n,'конец',W[-1]['e'])
z=[(W[i]['w'],W[i]['e'],W[i+1]['w'],W[i+1]['s']) for i in range(len(W)-1) if re.search(r'[.?!]»?$',W[i]['w']) and W[i+1]['s']-W[i]['e']<0.2]; print('без паузы',z)
i=[k for k,w in enumerate(W) if w['w']=='Гатчину.'][0]
for k,(a,b) in {i:(W[i]['s'],541.598),i+1:(542.303,542.78),i+2:(542.78,543.17),i+3:(543.17,543.618),i+4:(543.849,544.3)}.items(): W[k]['s'],W[k]['e']=a,b
json.dump(W,open('src/audio-words.json','w'),ensure_ascii=False)
