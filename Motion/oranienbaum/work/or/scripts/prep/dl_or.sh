# Terrarium-тайлы высот z12 (AWS Open Data): Ораниенбаум, Кронштадт, Петергоф, Ропша
D=${LNDATA:-/tmp/claude-0/s/165051780729/scratchpad/lndata}/z12; mkdir -p $D
dl(){ f=$3/t_$1_$2.png; [ -s $f ] || curl -s -m 60 --retry 4 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/$1/$2.png; }
export -f dl
python3 - <<P | xargs -P 16 -L1 bash -c 'dl $0 $1 $2'
import sys; sys.path.insert(0,'scripts/prep')
from lngeo import tile_xy
x0,y1=tile_xy(28.8,59.58,12); x1,y0=tile_xy(30.6,60.12,12)
for x in range(int(x0),int(x1)+1):
    for y in range(int(y0),int(y1)+1): print(x,y,'$D')
P
