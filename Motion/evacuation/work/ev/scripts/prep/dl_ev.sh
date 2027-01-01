# Terrarium-тайлы высот (AWS, открытые): z5 обзор, z7 Урал
D=${EVDATA:-/tmp/claude-0/s/165051780729/scratchpad/evdata}
dl(){ z=$1; x=$2; y=$3; d=$4; mkdir -p $d; f=$d/t_${x}_${y}.png; [ -s $f ] || curl -s -m 60 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl; export D
(
 for x in $(seq 17 23); do for y in $(seq 7 12); do echo "5 $x $y $D/z5"; done; done
 for x in $(seq 83 86); do for y in $(seq 37 42); do echo "7 $x $y $D/z7"; done; done
) | xargs -P 8 -L1 bash -c 'dl $0 $1 $2 $3'
echo DONE
