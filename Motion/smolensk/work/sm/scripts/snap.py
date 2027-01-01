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
json.dump(W,open('src/audio-words.json','w'),ensure_ascii=False); print('snapped',n)
