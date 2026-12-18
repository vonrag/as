# Terrarium-тайлы высот (AWS, открытые): z7 обзор, z10 Одесса
D=${ODDATA:-/tmp/claude-0/s/165051780729/scratchpad/oddata}
dl(){ z=$1; x=$2; y=$3; d=$4; mkdir -p $d; f=$d/t_${x}_${y}.png; [ -s $f ] || curl -s -m 60 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl; export D
(for x in $(seq 73 76); do for y in $(seq 44 46); do echo "7 $x $y $D/z7"; done; done
 for x in $(seq 597 601); do for y in $(seq 360 363); do echo "10 $x $y $D/z10"; done; done) | xargs -P 8 -L1 bash -c 'dl $0 $1 $2 $3'
echo DONE
