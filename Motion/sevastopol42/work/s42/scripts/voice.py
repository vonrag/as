# голос: укоротить длинные паузы, перенести тайминги ASR, выровнять громкость
import json,re,subprocess,numpy as np
S='/tmp/claude-0/s/165051780729/scratchpad/'; SRC='../../materials/voice.wav'; SR=48000
raw=subprocess.run(['ffmpeg','-v','error','-i',SRC,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
a=np.frombuffer(raw,dtype=np.float32).copy()
log=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',SRC,'-af','silencedetect=n=-38dB:d=0.24','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
cuts=[]
for s,e in zip(st,en):
    s=max(0,s); d=e-s
    if e>len(a)/SR-0.05: continue
    keep=min(d,0.24+0.36*(d-0.24))
    if d-keep>0.02: m=(s+e)/2+ (0.03 if d>0.2 else 0); cuts.append((m-(d-keep)/2,m+(d-keep)/2))
out=[];p=0;X=int(0.012*SR)
for c0,c1 in cuts:
    i0,i1=int(c0*SR),int(c1*SR); seg=a[p:i0].copy()
    nxt=a[i1-X:i1]; w=np.linspace(0,1,X)
    seg[-X:]=seg[-X:]*(1-w)+nxt*w; out.append(seg); p=i1
out.append(a[p:]); b=np.concatenate(out)
mp=lambda t: t-sum(min(max(t-c0,0),c1-c0) for c0,c1 in cuts)
A=json.load(open(S+'asr_s42.json'))
for w in A: w['s']=round(mp(w['s']),3); w['e']=round(mp(w['e']),3)
json.dump(A,open(S+'asr_s42c.json','w'),ensure_ascii=False)
b.astype(np.float32).tofile(S+'s42c.f32')
af='volume=4.2dB,alimiter=limit=0.84:attack=3:release=60:level=disabled'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',S+'s42c.f32','-af',af,'-c:a','libmp3lame','-b:a','192k','public/voice.mp3'],check=True)
print('было',round(len(a)/SR,2),'стало',round(len(b)/SR,2),'вырезов',len(cuts))
