# одно-кадровое пропадание субтитров: яркие пиксели в полосе субтитров
import subprocess,sys,numpy as np
p=sys.argv[1]; W,H=270,60
r=subprocess.run(['ffmpeg','-v','error','-i',p,'-vf',f'crop=iw:ih*0.08:0:ih*0.825,scale={W}:{H}:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,H,W,3).astype(int)
c=((a[...,0]>215)&(a[...,1]>165)).sum((1,2))
bad=[n for n in range(1,len(c)-1) if min(c[n-1],c[n+1])>60 and c[n]<0.35*min(c[n-1],c[n+1])]
print(p.split('/')[-1],len(c),'sub-drops:',len(bad),bad)
