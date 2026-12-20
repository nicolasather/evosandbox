import json, subprocess, sys, os
from PIL import Image, ImageDraw
W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
T = '/tmp/l018'
out = json.load(open(W + '/out/out_lot_018.json'))['items']
lot = json.load(open(W + '/lots/lot_018.json'))
ids = [x['id'] for x in lot]
lo, hi = int(sys.argv[1]), int(sys.argv[2])
cell, cols = 200, 5
sel = ids[lo:hi]
rows = (len(sel) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cell, rows * (cell + 16)), 'white')
d = ImageDraw.Draw(sheet)
for k, iid in enumerate(sel):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200" color="black">'
           '<rect width="100" height="100" fill="white"/>' + out[iid]['svg'] + '</svg>')
    p = f'{T}/{lo+k+1:03d}.svg'; open(p, 'w').write(svg)
    png = f'{T}/{lo+k+1:03d}.png'
    subprocess.run(['rsvg-convert', '-w', '200', '-h', '200', p, '-o', png], check=True)
    im = Image.open(png).convert('RGB')
    x, y = (k % cols) * cell, (k // cols) * (cell + 16)
    sheet.paste(im, (x, y + 16))
    d.text((x + 3, y + 2), f'{lo+k+1} {iid.replace("ev_","")[:26]}', fill='black')
sheet.save(f'{T}/sheet_{lo+1}_{hi}.png')
print('ok', f'{T}/sheet_{lo+1}_{hi}.png')
