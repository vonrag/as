# Terrarium-тайлы высот (AWS, открытые): z4 весь мир, z6 Иран — Кавказ
D=${LLDATA:-/tmp/claude-0/s/165051780729/scratchpad/lldata}
dl(){ z=$1; x=$2; y=$3; d=$4; mkdir -p $d; f=$d/t_${x}_${y}.png; [ -s $f ] || curl -s -m 60 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl; export D
(
 for x in $(seq 0 15); do for y in $(seq 1 10); do echo "4 $x $y $D/z4"; done; done
 for x in $(seq 38 43); do for y in $(seq 23 27); do echo "6 $x $y $D/z6"; done; done
) | xargs -P 8 -L1 bash -c 'dl $0 $1 $2 $3'
echo DONE
