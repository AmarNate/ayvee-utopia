#!/bin/bash
# all.sh W H name : the whole minute in four lanes
cd "$(dirname "$0")"; i=0; for r in "0 15" "15 30" "30 45" "45 59.95"; do set -- $1 $2 $3 $r; timeout 1500 node film.mjs $1 $2 60 $4 $5 p_$3_$i.mp4 > l_$i.txt 2>&1 & i=$((i+1)); set -- $1 $2 $3; done; wait
for k in 0 1 2 3; do echo "file p_$3_$k.mp4"; done > l_$3.txt; ffmpeg -v error -y -f concat -i l_$3.txt -i seg.wav -c:v copy -c:a aac -b:a 256k -shortest $3.mp4; grep -h "^s\|ERR" l_[0-3].txt; ffprobe -v error -show_entries format=duration -of csv=p=0 $3.mp4
