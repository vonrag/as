#!/bin/bash
# Финал по частям: scripts/render_part.sh ПАПКА ОТ ДО [число процессов] — отрезки с кадра ОТ по ДО в ПАПКА/sNNNNN.mp4 (одна вкладка на процесс).
# Склейка: scripts/render_part.sh ПАПКА join OUT.mp4 ЧИСЛО_КАДРОВ
set -euo pipefail
cd "$(dirname "$0")/.."
D=$1; mkdir -p "$D"
if [ "$2" = join ]; then
  ls "$D"/s*.mp4 | sort | sed "s#.*/#file '#; s#\$#'#" > "$D/list.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "$D/list.txt" -i public/voice.mp3 -map 0:v -map 1:a -c:v copy -af apad -shortest -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart "$3"
  GOT=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$3" | tr -d ',')
  [ "$GOT" = "$4" ] || { echo "кадров $GOT, должно быть $4"; exit 1; }
  echo "готово: $3, кадров $GOT"; exit 0
fi
A=$2; Z=$3; N=${4:-3}; STEP=$(( (Z - A + N) / N )); P=()
for i in $(seq 0 $((N - 1))); do
  a=$((A + i * STEP)); b=$((a + STEP - 1)); [ $b -gt "$Z" ] && b=$Z
  n=$(printf "%05d" $a)
  npx remotion render src/index.ts Vietnam "$D/s$n.mp4" --frames=$a-$b --muted --concurrency=1 --crf=20 --jpeg-quality=95 --browser-executable=/opt/pw-browsers/chromium > "$D/s$n.log" 2>&1 &
  P+=($!)
done
for p in "${P[@]}"; do wait "$p" || { echo "сбой рендера, см. $D/*.log"; exit 1; }; done
echo "часть $A-$Z готова"
