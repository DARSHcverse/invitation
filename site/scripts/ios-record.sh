#!/bin/zsh
# Records the envelope opening in the iOS Simulator's real Mobile Safari and cuts frames.
# Usage: scripts/ios-record.sh <slug> <outdir> [device]   (preview server must be on :4321)
set -e
slug=$1; out=$2; dev=${3:-"iPhone 17"}
mkdir -p $out
xcrun simctl io "$dev" recordVideo --codec=h264 --force $out/rec.mp4 &
rec=$!
sleep 1.5
xcrun simctl openurl "$dev" "http://localhost:4321/$slug?qa-open=4000&r=$RANDOM"
sleep 18
kill -INT $rec; wait $rec 2>/dev/null || true
# 10 fps contact frames from the recording
ffmpeg -loglevel error -y -i $out/rec.mp4 -vf "fps=10,scale=300:-1" $out/f_%03d.png
ls $out | wc -l
