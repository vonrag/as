# Terrarium-тайлы высот (AWS Open Data): z9 — вся карта, z11 — Ленинград, Ладога, Волхов, Тихвин
D=${LNDATA:-/tmp/claude-0/s/165051780729/scratchpad/lndata}
dl(){ z=$1; x=$2; y=$3; d=$4; f=$d/t_${x}_${y}.png; [ -s $f ] || curl -s -m 60 --retry 4 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl; mkdir -p $D/z9 $D/z11
python3 - <<'P' | xargs -P 16 -L1 bash -c 'dl $0 $1 $2 $3'
import sys; sys.path.insert(0,'scripts/prep')
from lngeo import tile_xy
import os
D=os.environ.get('LNDATA','/tmp/claude-0/s/165051780729/scratchpad/lndata')
for z,lo0,lo1,la0,la1 in ((9,26.8,35.2,57.8,62.2),(11,28.3,34.0,58.35,60.5)):
    x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
    for x in range(int(x0),int(x1)+1):
        for y in range(int(y0),int(y1)+1): print(z,x,y,f'{D}/z{z}')
P
echo тайлов: $(ls $D/z9 | wc -l) $(ls $D/z11 | wc -l); find $D/z9 $D/z11 -size -200c | wc -l
