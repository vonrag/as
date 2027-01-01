# Terrarium-тайлы высот (AWS, открытые): z7 — обзор, z9 — Мценск — Москва, z11 — Тула — Кашира, z12 — Тула
D=${VZDATA:-/tmp/claude-0/s/165051780729/scratchpad/vzdata}; export D; mkdir -p $D/z7 $D/z9 $D/z11 $D/z12
dl(){ z=$1; x=$2; y=$3; f=$D/z$z/t_${x}_${y}.png; [ -s $f ] || curl -s -m 40 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl
python3 -c "
from vzgeo import *
for lo0,lo1,la0,la1,z in RBOX.values():
    x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
    for x in range(int(x0),int(x1)+1):
        for y in range(int(y0),int(y1)+1): print(z,x,y)" | xargs -P 16 -L1 bash -c 'dl $0 $1 $2'
echo DONE; for z in 7 9 11 12; do ls $D/z$z | wc -l; done
