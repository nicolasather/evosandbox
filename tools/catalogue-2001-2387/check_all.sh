#!/bin/sh
# Kiểm toàn bộ các lô đã có cùng lúc (trùng cặp giữa các lô). Cách dùng: sh tools/catalogue-2001-2387/check_all.sh <catalogue.tsv>
D=data/expansion/catalogue-2001-2387
head -1 $D/lot_01_2001-2050.csv > /tmp/all_lots.csv
for f in $D/lot_*.csv; do tail -n +2 $f >> /tmp/all_lots.csv; done
python3 -I tools/catalogue-2001-2387/check_lot.py /tmp/all_lots.csv "$1"
