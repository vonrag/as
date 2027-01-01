#!/bin/bash
# Рендер ролика без битых кадров: несколько ОТДЕЛЬНЫХ процессов по одной вкладке (--concurrency=1), потом склейка без перекодирования.
# При --concurrency=2 и больше Chromium портит случайные кадры («двойные полосы»), особенно в концовке: 17 из 100 против 0.
#   scripts/render.sh OUT.mp4 [preview|final] [число процессов, по умолчанию 3]
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=$(realpath -m "$1"); MODE=${2:-final}; N=${3:-3}
if [ "$MODE" = preview ]; then Q=(--scale=0.5 --crf=26); else Q=(--crf=20 --jpeg-quality=95); fi
B=(--browser-executable=/opt/pw-browsers/chromium)
FR=$(npx remotion compositions src/index.ts "${B[@]}" 2>/dev/null | grep -E '^Vietnam ' | grep -oE '[0-9]+ +\(' | grep -oE '[0-9]+' | head -1)
[ -n "$FR" ] || { echo "не удалось узнать число кадров"; exit 1; }
T="out/seg_$$"; mkdir -p "$T"
STEP=$(( (FR + N - 1) / N )); P=()
for i in $(seq 0 $((N - 1))); do
  a=$((i * STEP)); b=$((a + STEP - 1)); [ $b -ge "$FR" ] && b=$((FR - 1))
  npx remotion render src/index.ts Vietnam "$T/s$i.mp4" --frames=$a-$b --muted --concurrency=1 "${Q[@]}" "${B[@]}" > "$T/s$i.log" 2>&1 &
  P+=($!); echo "file 's$i.mp4'" >> "$T/list.txt"
done
for p in "${P[@]}"; do wait "$p" || { echo "сбой рендера, см. $T/*.log"; exit 1; }; done
ffmpeg -v error -y -f concat -safe 0 -i "$T/list.txt" -i public/voice.mp3 -map 0:v -map 1:a -c:v copy -af 'volume=1.3dB,alimiter=limit=0.84:level=false:latency=1,apad' -shortest -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart "$OUT"
GOT=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$OUT" | tr -d ',')
[ "$GOT" = "$FR" ] || { echo "кадров $GOT, должно быть $FR"; exit 1; }
rm -r "$T"; echo "готово: $OUT, кадров $GOT"
