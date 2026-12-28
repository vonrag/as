# слова, пропущенные распознаванием, — по отдельному прогону; границы предложений — по самой длинной паузе рядом
import json,re,subprocess,sys
o=subprocess.run(['ffmpeg','-v','info','-i',sys.argv[1],'-af','silencedetect=n=-38dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
S=list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)],[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]))
W=json.load(open('src/audio-words.json')); n=0
FIX=[(('фельдмаршал','теряет','должность.'),(533.8,534.5,535.0,535.82)),(('под','толщей','скалы,'),(591.06,591.38,591.84,592.52)),(('раненых','и','жителей,','и','остатки'),(764.81,765.17,765.39,765.81,766.37,766.75))]
for ws,ts in FIX:
    i=[k for k in range(len(W)) if all(W[k+j]['w']==w for j,w in enumerate(ws)) and abs(W[k]['s']-ts[0])<6]; assert len(i)==1,(ws,i)
    for j in range(len(ws)): W[i[0]+j]['s'],W[i[0]+j]['e']=ts[j],ts[j+1]
W[0]['s']=max(W[0]['s'],round(S[0][1],3)) if S[0][0]<0.05 else W[0]['s']
for i in range(len(W)-1):
    a,b=W[i],W[i+1]
    if re.search(r'[.?!:,]»?$',a['w']):
        c=[(y-x,x,y) for x,y in S if x>a['s']+0.08 and y<b['e']-0.05 and y-x>=0.2]
        if c:
            _,x,y=max(c)
            if abs(a['e']-x)>0.03 or abs(b['s']-y)>0.03: n+=1; a['e']=round(x,3); b['s']=round(y,3)
for i in range(len(W)-1):
    g=W[i+1]['s']-W[i]['e']
    if g<0: W[i]['e']=W[i+1]['s']; g=0
    assert W[i]['e']>W[i]['s'],(i,W[i],W[i+1])
    if 0<g<0.25 and not re.search(r'[.?!:]»?$',W[i]['w']): W[i]['e']=W[i+1]['s']
for i,w in enumerate(W):          # слишком короткое слово делит время с соседом по фразе
    if w['e']-w['s']<0.1:
        j=i-1 if re.search(r'[.?!]»?$',w['w']) else i+1; a,b=(W[j],w) if j<i else (w,W[j])
        if b['s']-a['e']<0.05: m=a['s']+(b['e']-a['s'])*(len(a['w'])+1.5)/(len(a['w'])+len(b['w'])+3); a['e']=b['s']=round(m,3)
W[-1]['e']=min(W[-1]['e'],round(S[-1][0],3)) if S[-1][0]>W[-1]['s'] else W[-1]['e']
json.dump(W,open('src/audio-words.json','w'),ensure_ascii=False); print('поправлено границ',n,'конец',W[-1]['e'],'начало',W[0])
print('без паузы',[(W[i]['w'],W[i]['e'],W[i+1]['w'],W[i+1]['s']) for i in range(len(W)-1) if re.search(r'[.?!]»?$',W[i]['w']) and W[i+1]['s']-W[i]['e']<0.2])
print('короткие',[(x['w'],x['s'],round(x['e']-x['s'],2)) for x in W if x['e']-x['s']<0.07])
