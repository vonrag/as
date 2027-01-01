#!/bin/bash
# доснять кусок A–B тремя процессами (preview) в папку DIR: scripts/midfix.sh DIR A B
set -euo pipefail; cd "$(dirname "$0")/.."; T=$1; A=$2; B=$3; ST=$(( (B - A + 3) / 3 )); P=()
for i in 0 1 2; do a=$((A + i * ST)); b=$((a + ST - 1)); [ $b -gt $B ] && b=$B
npx remotion render src/index.ts Vietnam "$T/m$i.mp4" --frames=$a-$b --muted --concurrency=1 --scale=0.5 --crf=26 --browser-executable=/opt/pw-browsers/chromium > "$T/m$i.log" 2>&1 & P+=($!); done
for p in ${P[@]}; do wait $p; done; ls -la $T
