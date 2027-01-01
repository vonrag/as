# Terrarium-тайлы высот (AWS, открытые): z6 обзор, z8 Крым, z11 Севастополь
D=${SVDATA:-/tmp/claude-0/s/165051780729/scratchpad/svdata}
dl(){ z=$1; x=$2; y=$3; d=$4; mkdir -p $d; f=$d/t_${x}_${y}.png; [ -s $f ] || curl -s -m 60 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl; export D
(for x in $(seq 36 39); do for y in $(seq 22 24); do echo "6 $x $y $D/z6"; done; done
 for x in $(seq 150 154); do for y in $(seq 90 92); do echo "8 $x $y $D/z8"; done; done
 for x in $(seq 1212 1217); do for y in $(seq 737 742); do echo "11 $x $y $D/z11"; done; done) | xargs -P 8 -L1 bash -c 'dl $0 $1 $2 $3'
echo DONE
