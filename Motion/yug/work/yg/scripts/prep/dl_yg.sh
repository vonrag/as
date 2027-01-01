# Terrarium-тайлы высот (AWS, открытые данные); уже скачанные берутся из общей папки
D=${VZDATA:-/tmp/claude-0/s/165051780729/scratchpad/ygdata}; export D; mkdir -p $D/z7 $D/z9 $D/z10 $D/z11 $D/z12
dl(){ f=$D/z$1/t_$2_$3.png; [ -s $f ] || curl -s -m 40 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$1/$2/$3.png; }
export -f dl
python3 yggeo.py | sort -u | xargs -P 16 -L1 bash -c 'dl $0 $1 $2'
echo DONE; for z in 7 9 10 11 12; do ls $D/z$z | wc -l; done; find $D -size -1k
