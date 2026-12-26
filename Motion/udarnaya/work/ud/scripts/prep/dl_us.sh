# Terrarium-тайлы высот z12 (AWS Open Data) для горловины у Мясного Бора; остальной рельеф — из проекта «Блокада» (relief_bl.py)
D=${LNDATA:-/tmp/claude-0/s/165051780729/scratchpad/lndata}/z12b; mkdir -p $D; export D
dl(){ f=$D/t_${1}_${2}.png; [ -s $f ] || curl -s -m 60 --retry 4 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/$1/$2.png; }
export -f dl
python3 - <<'P' | xargs -P 16 -L1 bash -c 'dl $0 $1'
import sys; sys.path.insert(0,'scripts/prep')
from lngeo import tile_xy
x0,y1=tile_xy(30.45,58.60,12); x1,y0=tile_xy(31.95,59.42,12)
for x in range(int(x0),int(x1)+1):
    for y in range(int(y0),int(y1)+1): print(x,y)
P
echo тайлов: $(ls $D | wc -l), битых: $(find $D -size -200c | wc -l)
