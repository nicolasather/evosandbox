#!/bin/sh
# Dựng hình và bảng xem trước cho một lô. Cách dùng: sh finish_lot.sh <module> <stt_dau> <stt_cuoi> <so_lo>
M=$1; A=$2; B=$3; N=$4
T=/tmp/art_$N; rm -rf $T
python3 -I tools/catalogue-2001-2387/render_lot.py $M $A $B $T >/dev/null || exit 1
D=data/expansion/catalogue-2001-2387/art/lot_$N; rm -rf $D; mkdir -p $D
cp -r $T/2d $T/25d $D/
node tools/catalogue-2001-2387/shot.js $T/sheet_2d.html $D/preview_2d.png
node tools/catalogue-2001-2387/shot.js $T/sheet_25d.html $D/preview_25d.png
echo "xong $D: $(ls $D/2d | wc -l) svg 2D, $(ls $D/25d | wc -l) svg 2.5D"
