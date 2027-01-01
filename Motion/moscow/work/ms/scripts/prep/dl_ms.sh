# Terrarium-тайлы высот (AWS, открытые): z7 — обзор, z8 — окрестности Москвы
D=${MSDATA:-/tmp/claude-0/s/165051780729/scratchpad/mosdata}
dl(){ z=$1; x=$2; y=$3; d=$4; f=$d/t_${x}_${y}.png; [ -s $f ] || curl -s -m 60 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl; export D
(for x in $(seq 73 80); do for y in $(seq 37 43); do echo "7 $x $y $D/tiles_ov"; done; done; for x in $(seq 151 157); do for y in $(seq 77 83); do echo "8 $x $y $D/tiles_mos"; done; done) | xargs -P 8 -L1 bash -c 'dl $0 $1 $2 $3'
echo DONE
