#!/bin/bash
# pack.sh <render folder>  -> assets/figures/NNN.webp + NNN-m.webp (big) and sheet.webp + sheet-m.webp (all of them small, for lists)
set -e; IN="$1"; OUT="$(cd "$(dirname "$0")/../.."; pwd)/assets/figures"; T=$(mktemp -d); mkdir -p "$OUT"; N=$(ls "$IN"/???.png | wc -l | tr -d ' ')
one(){ b=$(basename $1 .png); cwebp -quiet -q 78 "$1" -o "$OUT/$b.webp"
  ffmpeg -v error -y -f lavfi -i color=white:s=512x512 -i "$IN/$b-m.png" -filter_complex "[1]format=gray[a];[0][a]alphamerge,format=rgba" -frames:v 1 "$T/$b-m.png"; cwebp -quiet -q 60 -alpha_q 70 "$T/$b-m.png" -o "$OUT/$b-m.webp"
  ffmpeg -v error -y -i "$1" -vf "eq=gamma=1.35:contrast=1.08,scale=132:132:flags=lanczos,unsharp=3:3:.5" "$T/s$b.png"; ffmpeg -v error -y -i "$T/$b-m.png" -vf "scale=132:132:flags=lanczos" "$T/m$b.png"; }
i=0; for f in "$IN"/???.png; do one "$f" & i=$((i+1)); [ $((i%8)) = 0 ] && wait; done; wait
R=$(( (N+15)/16 )); ffmpeg -v error -y -framerate 1 -i "$T/s%03d.png" -vf "tile=16x$R" -frames:v 1 "$T/sheet.png"; ffmpeg -v error -y -framerate 1 -i "$T/m%03d.png" -vf "format=rgba,tile=16x$R:color=black@0" -frames:v 1 "$T/sheet-m.png"
cwebp -quiet -q 80 "$T/sheet.png" -o "$OUT/sheet.webp"; cwebp -quiet -q 60 -alpha_q 80 "$T/sheet-m.png" -o "$OUT/sheet-m.webp"; rm -r "$T"; echo "$N pictures, $R rows"; du -sh "$OUT"
