#!/bin/sh
# Dùng: tools/craft-1001-1500/finish_batch.sh <số lô>  (từ thư mục gốc repo)
set -e
N=$(printf %02d $1)
D=data/craft-batches/thread-1001-1500
export PYTHONPATH=tools/craft-1001-1500
python3 tools/craft-1001-1500/build_csv.py $1
python3 tools/craft-1001-1500/art/batch_$N.py
node tools/craft-1001-1500/render.js $D/art/batch_${N}_svg.json $D/art/batch_${N}_sheet 10
python3 tools/craft-1001-1500/check.py | head -3
