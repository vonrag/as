# одно-кадровое пропадание субтитров: яркие пиксели в полосе субтитров (читает видео потоком, чтобы хватало памяти на длинный ролик)
import subprocess,sys,numpy as np
p=sys.argv[1]; W,H=270,60
f=subprocess.Popen(['ffmpeg','-v','error','-i',p,'-vf',f'crop=iw:ih*0.08:0:ih*0.825,scale={W}:{H}:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
c=[]
while True:
    b=f.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    a=np.frombuffer(b,np.uint8).reshape(H,W,3)
    c.append(int(((a[...,0]>215)&(a[...,1]>165)).sum()))
if f.wait(): sys.exit('ffmpeg: ошибка чтения')
bad=[n for n in range(1,len(c)-1) if min(c[n-1],c[n+1])>60 and c[n]<0.35*min(c[n-1],c[n+1])]
print(p.split('/')[-1],len(c),'sub-drops:',len(bad),bad)
