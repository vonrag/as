# Terrarium-тайлы высот (AWS, открытые): z7 — обзор, z9 — выступ
D=${RZDATA:-/tmp/claude-0/s/165051780729/scratchpad/rzdata}; export D
dl(){ z=$1; x=$2; y=$3; f=$D/z$z/t_${x}_${y}.png; [ -s $f ] || curl -s -m 40 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl
python3 -c "
from rzgeo import *
for lo0,lo1,la0,la1,z in RBOX.values():
    x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
    for x in range(int(x0),int(x1)+1):
        for y in range(int(y0),int(y1)+1): print(z,x,y)" | xargs -P 16 -L1 bash -c 'dl $0 $1 $2'
echo DONE; ls $D/z7 | wc -l; ls $D/z9 | wc -l
