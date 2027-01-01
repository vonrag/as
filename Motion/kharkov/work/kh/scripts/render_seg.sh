#!/bin/bash
# Отдельные отрезки финала параллельно: scripts/render_seg.sh ПАПКА 3480-3554 3630-4167 … — каждый отрезок свой процесс и файл ПАПКА/sNNNNN.mp4
# Склейка всех отрезков папки: scripts/render_part.sh ПАПКА join OUT.mp4 ЧИСЛО_КАДРОВ
set -euo pipefail
cd "$(dirname "$0")/.."
D=$1; shift; mkdir -p "$D"; P=()
for r in "$@"; do
  n=$(printf "%05d" "${r%-*}")
  npx remotion render src/index.ts Vietnam "$D/s$n.mp4" --frames="$r" --muted --concurrency=1 --crf=20 --jpeg-quality=95 --browser-executable=/opt/pw-browsers/chromium > "$D/s$n.log" 2>&1 &
  P+=($!)
done
for p in "${P[@]}"; do wait "$p" || { echo "сбой рендера, см. $D/*.log"; exit 1; }; done
echo "готово: $*"
