import sys, glob
from PIL import Image, ImageDraw
S='/tmp/claude-0/s/165051780729/scratchpad/stills/'
ts=[float(x) for x in sys.argv[2:]]
ims=[]
for t in ts:
    im=Image.open(f"{S}{__import__('os').environ.get('PREFIX','s')}_{int(round(t*10)):04d}.png").convert('RGB').resize((360,640),Image.LANCZOS)
    d=ImageDraw.Draw(im); d.rectangle([0,0,70,22],fill=(0,0,0)); d.text((4,4),f"{t:.1f}s",fill=(255,255,0)); ims.append(im)
cols=3; rows=(len(ims)+cols-1)//cols
sh=Image.new('RGB',(360*cols,640*rows))
for i,im in enumerate(ims): sh.paste(im,((i%cols)*360,(i//cols)*640))
sh.save(sys.argv[1])
