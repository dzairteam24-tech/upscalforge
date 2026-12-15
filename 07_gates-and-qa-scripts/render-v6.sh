#!/usr/bin/env bash
# Render a v6 PuzzleScene in 9:16 and/or 16:9, then master the audio to −14 LUFS / −1.5 dBTP / 48 kHz.
# Usage: bash scripts/render-v6.sh <scene> [out_dir] [aspects...]   e.g. bash scripts/render-v6.sh v6_pipes videos/v6-pilot 9:16 16:9
set -euo pipefail
cd "$(dirname "$0")/.."
SCENE=${1:?scene id}; OUT=${2:-videos/v6-pilot}; shift $(( $# >= 2 ? 2 : 1 ))
ASPECTS=("$@"); [ ${#ASPECTS[@]} -eq 0 ] && ASPECTS=("9:16" "16:9")
mkdir -p "$OUT"; BUNDLE=.v6-bundle-render
rm -rf "$BUNDLE"; npx remotion bundle remotion/index.ts --out-dir="$BUNDLE" --log=error >/dev/null
for A in "${ASPECTS[@]}"; do
  TAG=$([ "$A" = "9:16" ] && echo v || echo w)
  RAW="$OUT/_${SCENE}_${TAG}.mp4"; FIN="$OUT/${SCENE}_${TAG}.mp4"
  npx remotion render "$BUNDLE" PuzzleV6 "$RAW" --props="{\"scene\":\"$SCENE\",\"aspect\":\"$A\"}" --codec=h264 --crf=16 --log=error
  # Two-pass linear EBU R128 mastering (highpass 70 Hz removes sub-rumble; linear mode avoids pumping timer/pauses)
  LN_JSON=$(ffmpeg -y -i "$RAW" -af "highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | awk '/^{/{p=1} p{print} /^}/{p=0}')
  LN_ARGS=$(python -I -c 'import json,sys; d=json.loads(sys.argv[1]); print(f"measured_I={d[\"input_i\"]}:measured_TP={d[\"input_tp\"]}:measured_LRA={d[\"input_lra\"]}:measured_thresh={d[\"input_thresh\"]}:offset={d[\"target_offset\"]}:linear=true")' "$LN_JSON" 2>/dev/null || echo "")
  if [ -n "$LN_ARGS" ]; then
    ffmpeg -y -v error -i "$RAW" -c:v copy -af "highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11:${LN_ARGS}" -ar 48000 -c:a aac -b:a 192k "$FIN"
  else
    ffmpeg -y -v error -i "$RAW" -c:v copy -af "highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k "$FIN"
  fi
  rm -f "$RAW"; echo "done: $FIN"
done
rm -rf "$BUNDLE"
