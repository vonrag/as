dl(){ z=$1; x=$2; y=$3; d=$4; f=$d/t_${x}_${y}.png; [ -s $f ] || curl -s -m 60 --retry 3 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$z/$x/$y.png; }
export -f dl
(for x in $(seq 65 79); do for y in $(seq 26 43); do echo "7 $x $y tiles_ov"; done; done; for x in $(seq 141 153); do for y in $(seq 55 75); do echo "8 $x $y tiles_fin"; done; done; for x in $(seq 294 302); do for y in $(seq 143 150); do echo "9 $x $y tiles_isth"; done; done) | xargs -P 8 -L1 bash -c 'dl $0 $1 $2 $3'
echo DONE
