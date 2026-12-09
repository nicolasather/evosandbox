"""Render registered drawings (or art.json ids) to a labelled contact sheet.  usage: sheet.py out.png id [id...] | --prefix rx_ ..."""
from __future__ import annotations
import json, subprocess, sys, os, tempfile
from pathlib import Path
from lib import ROOT, REG

def svg_of(markup: str, size=128) -> bytes:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="{size}" height="{size}"><rect width="100" height="100" fill="white"/>'
            f'<g fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{markup}</g></svg>').encode()

def render(markup: str, out: str, size=128):
    subprocess.run(['rsvg-convert', '-o', out], input=svg_of(markup, size), check=True)

def sheet(markups: dict[str, str], out: str, cols=8, size=128):
    d = tempfile.mkdtemp()
    files = []
    for i, (k, m) in enumerate(markups.items()):
        p = f'{d}/{i:04d}.png'
        render(m, p, size)
        files += ['-label', k.replace('rx_', '')[:22], p]
    subprocess.run(['montage', '-pointsize', '10'] + files + ['-tile', f'{cols}x', '-geometry', f'{size}x{size}+3+3', out], check=True)

if __name__ == '__main__':
    import importlib, glob
    for f in sorted(glob.glob(str(Path(__file__).parent / 'batch_*.py'))):
        importlib.import_module(Path(f).stem)
    out = sys.argv[1]
    ids = sys.argv[2:]
    sel = [i for i in REG if any(i.startswith(p) or p == '*' for p in ids)] if ids else list(REG)
    sheet({i: REG[i]().markup() for i in sel}, out)
    print(len(sel), 'drawn ->', out)
