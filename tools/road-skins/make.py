#!/usr/bin/env python3
"""What the surfaces along the road of time are made of: earth, stones, tar, brick, tiles, bark ... Each is worked out here once, as a
height and a colour, and saved as two pictures the game loads (public/world/road-skins-*.webp). No photographs, no outside sources.
Run:  python3 tools/road-skins/make.py        (needs numpy and Pillow; about a minute)
The order and the sizes are repeated in components/timeline3d/skins.ts."""
import os, sys
import numpy as np
from PIL import Image

N, OUT, COLS = 1024, 512, 6
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'world')
yy, xx = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N, indexing='ij')
FX, FY = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N)
FR = np.hypot(FX, FY)

def rng(s): return np.random.default_rng(s)
def norm(a): a = a - a.mean(); return a / (np.abs(a).max() + 1e-9)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, k): return a + (b - a) * k
def noise(seed, lo, hi, slope=1.6, sx=1., sy=1.):
    """unevenness from features of N/lo down to N/hi, without a seam; -1..1"""
    r = np.hypot(FX * sx, FY * sy); amp = np.where((r >= lo) & (r <= hi), np.maximum(r, 1) ** -slope, 0)
    a = np.fft.ifft2(np.fft.fft2(rng(seed).standard_normal((N, N))) * amp).real
    return a / (a.std() * 3 + 1e-9)
def blur(a, s): return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * FR * s / N) ** 2)).real
def cells(nx, ny, seed, u=xx, v=yy, jit=.82, power=False):
    """scattered points: nearest distance, distance to the border, a number for each, where from its middle"""
    g = rng(seed); px, py, ident = g.random((ny, nx)), g.random((ny, nx)), g.random((ny, nx)); X, Y = u * nx, v * ny; ci, cj = np.floor(X).astype(int), np.floor(Y).astype(int)
    best = np.full(X.shape, 9.); idx = np.zeros(X.shape); bx = np.zeros(X.shape); by = np.zeros(X.shape); D = []
    for dj in (-2, -1, 0, 1, 2):
        for di in (-2, -1, 0, 1, 2):
            i, j = ci + di, cj + dj; w, q = i % nx, j % ny; vx = i + .5 + (px[q, w] - .5) * jit - X; vy = j + .5 + (py[q, w] - .5) * jit - Y; d = np.hypot(vx, vy); D.append((vx, vy, d, ident[q, w])); m = d < best
            best = np.where(m, d, best); idx = np.where(m, ident[q, w], idx); bx = np.where(m, vx, bx); by = np.where(m, vy, by)
    edge = np.full(X.shape, 9.)
    for vx, vy, d, k in D:
        ax, ay = vx - bx, vy - by; l = np.hypot(ax, ay); ok = l > 1e-4; e = np.where(ok, ((vx + bx) * .5 * ax + (vy + by) * .5 * ay) / np.maximum(l, 1e-4), 9.); edge = np.minimum(edge, e)
    return best, edge, idx, bx, by
def rows(nx, ny, seed, shift=.5, wob=0.):
    """stones in rows: distance from the joint (in rows), a number for each, where inside"""
    g = rng(seed); v = yy * ny; r = np.floor(v).astype(int) % ny; off = g.random(ny) * wob + (np.arange(ny) % 2) * shift; u = xx * nx + off[r]; c = np.floor(u).astype(int) % nx
    fu, fv = u % 1, v % 1; ident = g.random((ny, nx))[r, c]; ex = np.minimum(fu, 1 - fu) * ny / nx; ey = np.minimum(fv, 1 - fv); return np.minimum(ex, ey), ex, ey, ident, fu, fv
def rounded(ex, ey, r):
    """height of a cushion with round corners"""
    a, b = np.clip(1 - ex / r, 0, 1), np.clip(1 - ey / r, 0, 1); return np.sqrt(np.clip(1 - a * a - b * b, 0, 1))
def pebbles(H, C, n, size, seed, share, tones, lift, flat=.75, press=.35):
    """stones lying on what is there, some pressed in"""
    d, e, k, vx, vy = cells(n, n, seed, jit=.7); g = np.modf(k * 57.3)[0]; r = size * (.45 + .75 * np.modf(k * 91.7)[0]); a = np.modf(k * 13.1)[0] * 6.283; ux, uy = vx * np.cos(a) + vy * np.sin(a), (vy * np.cos(a) - vx * np.sin(a)) / flat
    q = np.hypot(ux, uy) / r + noise(seed + 5, 20, 90) * .16; on = (g < share) & (q < 1); dome = np.sqrt(np.clip(1 - q * q, 0, 1)) ** .8; h = H + on * (dome * lift * r / size - press * lift * .5) ; h = np.maximum(h, np.where(on, H + .02, H))
    tone = np.array(tones)[(np.modf(k * 37.9)[0] * len(tones)).astype(int) % len(tones)] * (.75 + .5 * np.modf(k * 71.3)[0])[..., None] * (1 + noise(seed + 9, 60, 300, .6) * .16)[..., None]
    shade = 1 - .45 * sm(1.35, 1., q) * (g < share); C = C * shade[..., None]; return h, np.where(on[..., None], tone * (.7 + .3 * dome)[..., None], C)
def rgb(*c): return np.ones((N, N, 3)) * np.array(c)
def blades(H, C, many, seed, long, wide, tones, lift, lean=.9):
    """grass seen from above: strokes that lie over each other"""
    g = rng(seed); h, c = H.copy(), C.copy(); steps = int(long * 1.3)
    x, y, a, l, w, t, b = g.random(many) * N, g.random(many) * N, g.random(many) * 6.283, long * (.45 + .8 * g.random(many)), wide * (.6 + .8 * g.random(many)), g.integers(0, len(tones), many), .7 + .6 * g.random(many); bend = (g.random(many) - .5) * lean * 2; tones = np.array(tones)
    for s in range(steps):
        k = s / steps; X, Y = x + np.cos(a + bend * k) * l * k, y + np.sin(a + bend * k) * l * k; ww = w * (1 - k) ** .7; rise = lift * (k * (1.25 - k)) * 3.2 + b * lift * .12
        for o in np.arange(-int(wide) - 1, int(wide) + 2):
            i, j = (X - np.sin(a) * o).astype(int) % N, (Y + np.cos(a) * o).astype(int) % N; ok = (np.abs(o) <= ww) & (h[j, i] < H.mean() + rise + H[j, i] * .3)
            h[j[ok], i[ok]] = H.mean() + rise[ok] + H[j[ok], i[ok]] * .3; c[j[ok], i[ok]] = tones[t[ok]] * (b[ok] * (.55 + .6 * k) * (1 - .18 * (o == int(ww[ok].mean()) if ok.any() else 0)))[:, None]
    return h, c
SOIL = [(.21, .16, .11), (.3, .24, .17), (.16, .125, .09), (.36, .31, .24)]; GREY = [(.33, .32, .3), (.24, .235, .23), (.42, .39, .34), (.3, .25, .2)]

# ---- each returns: height (any scale), colour in linear light. Grounds carry their own colour; walls are drawn round 1 = as the thing is painted
def turf():
    H = noise(1, 2, 14, 1.4) * .5 + noise(2, 14, 90, 1.1) * .25; C = rgb(.5, .46, .38) * (.7 + .3 * noise(3, 8, 200, .8))[..., None]; H, C = pebbles(H, C, 26, .3, 4, .12, [(.6, .56, .5), (.45, .42, .38)], .12)
    H, C = blades(H, C, 21000, 6, 46, 2, [(.86, .95, .66), (.72, .84, .52), (.98, 1.02, .74), (.62, .74, .44), (1.12, 1.02, .72)], .55); return H, C * (.55 + .75 * sm(-.5, .8, H))[..., None]
def path():
    H = noise(11, 1, 9, 1.5) * .5 + noise(12, 9, 60, 1.3) * .22 + noise(13, 60, 400, .7) * .045
    for i in range(9): # prints of heels and hooves
        g = rng(20 + i); cx, cy, a = g.random(), g.random(), (g.random() - .5) * .7; dx, dy = (xx - cx + .5) % 1 - .5, (yy - cy + .5) % 1 - .5; u, v = dx * np.cos(a) + dy * np.sin(a), dy * np.cos(a) - dx * np.sin(a); q = np.hypot(u / .035, v / .075); H -= .2 * sm(1.1, .7, q); H += .09 * np.exp(-((q - 1.25) * 5) ** 2)
    C = rgb(.27, .205, .135) * (1 + .22 * noise(14, 2, 40, 1) + .16 * noise(15, 40, 400, .5) + .3 * np.clip(blur(H, 2) - blur(H, 14), -1, 1))[..., None]; H, C = pebbles(H, C, 34, .34, 16, .3, SOIL + GREY[:2], .16); return pebbles(H, C, 13, .3, 17, .22, GREY, .3)
def cart():
    H = noise(21, 1, 8, 1.4) * .42 + noise(22, 8, 70, 1.2) * .3; d, e, k, *_ = cells(15, 15, 23, jit=.95); H += np.sqrt(np.clip(1 - (d / .5) ** 2, 0, 1)) * (k > .55) * .22 * k
    C = rgb(.235, .165, .1) * (1 + .3 * noise(24, 2, 60, .9) + .2 * noise(25, 60, 400, .4))[..., None]; H, C = pebbles(H, C, 40, .36, 26, .42, SOIL, .15); return pebbles(H, C, 17, .34, 27, .3, GREY + SOIL[1:2], .3)
def slabs():
    w1, w2 = noise(31, 2, 8, 1.2) * .012, noise(32, 2, 8, 1.2) * .012; d, e, k, vx, vy = cells(6, 6, 33, (xx + w1) % 1, (yy + w2) % 1, .75); e = e + noise(34, 14, 80, 1.1) * .02; top = np.clip(e / .2, 0, 1); dome = np.sqrt(1 - (1 - top) ** 2)
    tilt = vx * (np.modf(k * 17.3)[0] - .5) + vy * (np.modf(k * 29.1)[0] - .5); wear = noise(35, 3, 24, 1.3) * .1 + noise(36, 30, 200, .9) * .035; crack = np.abs(noise(37, 3, 40, 1.4)); H = np.where(e > .015, .25 + dome * .75 + tilt * .22 + wear * dome - .12 * sm(.02, .0, crack) * (np.modf(k * 7.7)[0] > .6), .06 + noise(38, 20, 160, .9) * .05)
    st = np.array([(.34, .325, .3), (.27, .262, .25), (.4, .365, .31), (.3, .29, .285)])[(k * 4).astype(int)] * (.82 + .4 * np.modf(k * 53.1)[0])[..., None] * (1 + .2 * noise(39, 4, 60, .9) + .14 * noise(40, 60, 400, .4))[..., None]; moss = mix(rgb(.085, .07, .05), rgb(.1, .15, .045), sm(-.1, .3, noise(41, 4, 30, 1))[..., None]) * (1 + .4 * noise(42, 80, 400, .3))[..., None]
    return H, mix(moss, st * (.6 + .4 * dome)[..., None], sm(.0, .04, e)[..., None])
def mud():
    H = noise(51, 1, 7, 1.3) * .5 + noise(52, 7, 40, 1.3) * .35; d, e, k, *_ = cells(9, 9, 53, jit=.95); H += np.sqrt(np.clip(1 - (d / .55) ** 2, 0, 1)) * .3 * (k > .4) + noise(54, 40, 200, .8) * .05
    for i in range(12):
        g = rng(60 + i); cx, cy = g.random(), g.random(); q = np.hypot(((xx - cx + .5) % 1 - .5) / .045, ((yy - cy + .5) % 1 - .5) / .055); H -= .35 * sm(1.05, .75, q); H += .16 * np.exp(-((q - 1.25) * 4.5) ** 2)
    C = rgb(.15, .1, .06) * (1 + .5 * np.clip(H, -.6, .8) + .2 * noise(55, 20, 300, .6))[..., None]; return pebbles(H, C, 22, .3, 56, .16, SOIL, .18)
def setts():
    e, ex, ey, k, fu, fv = rows(12, 14, 71, .5, .35); wob = noise(72, 6, 60, 1.2) * .055; ex, ey = ex + wob, ey + noise(73, 6, 60, 1.2) * .055; m = np.minimum(ex, ey); dome = rounded(ex - .05, ey - .05, .42); tilt = (fu - .5) * (np.modf(k * 19.3)[0] - .5) * .35 + (fv - .5) * (np.modf(k * 31.7)[0] - .5) * .35; H = np.where(m > .05, .3 + dome * .7 + tilt + (k - .5) * .26 + noise(74, 20, 200, .9) * .07, .08 + noise(75, 30, 300, .7) * .06)
    st = np.array([(.23, .225, .235), (.17, .168, .175), (.3, .28, .26), (.25, .21, .185), (.2, .2, .215)])[(k * 5).astype(int)] * (.8 + .5 * np.modf(k * 41.3)[0])[..., None] * (1 + .16 * noise(76, 10, 90, .8) + .24 * noise(77, 90, 480, .3))[..., None]; dirt = mix(rgb(.085, .07, .052), rgb(.085, .125, .04), sm(.0, .3, noise(78, 3, 24, 1))[..., None]); return H, mix(dirt, st * (.55 + .45 * dome)[..., None], sm(.035, .085, m)[..., None])
def gravel():
    H = noise(81, 1, 10, 1.3) * .3; C = rgb(.17, .14, .11) * (1 + .3 * noise(82, 30, 300, .5))[..., None]
    for n, s, sh, l in ((44, .5, .9, .16), (30, .5, .8, .24), (17, .4, .4, .34)): H, C = pebbles(H, C, n, s, 83 + n, sh, GREY + SOIL[1:2] + [(.46, .42, .36), (.38, .34, .29)], l, .8, .2)
    return H, C
def tar():
    d, e, k, *_ = cells(120, 120, 91, jit=.95); chip = np.sqrt(np.clip(1 - (d / .62) ** 2, 0, 1)); H = chip * (.35 + .65 * np.modf(k * 9.7)[0]) * .4 + noise(92, 1, 8, 1.3) * .45 + noise(93, 8, 40, 1.2) * .14
    cr = np.abs(noise(94, 2, 60, 1.5)); on = sm(.3, .6, noise(95, 1, 4, 1) + .32); net = cells(9, 9, 96, (xx + noise(97, 4, 40, 1.2) * .02) % 1, (yy + noise(98, 4, 40, 1.2) * .02) % 1)[1]; al = sm(.55, .8, noise(99, 1, 4, 1) + .3) * sm(.03, .008, net); line = np.maximum(sm(.018, .005, cr) * on, al); H -= line * .9
    C = np.array([(.052, .053, .056), (.075, .075, .078), (.12, .118, .112), (.2, .192, .178), (.045, .046, .05)])[(np.modf(k * 23.3)[0] ** 1.8 * 5).astype(int) % 5] * (.55 + .7 * chip)[..., None] * (1 + .3 * noise(100, 1, 24, 1))[..., None]; return H, C * (1 - .8 * line)[..., None]
def flags():
    e, ex, ey, k, fu, fv = rows(3, 4, 111, .5, .15); w = noise(112, 10, 100, 1.1) * .008; ex, ey = ex + w, ey + w; m = np.minimum(ex, ey); top = rounded(ex - .012, ey - .012, .05); H = np.where(m > .012, .45 + .4 * top + (k - .5) * .16 + (fu - .5) * (np.modf(k * 7.7)[0] - .5) * .2 + noise(113, 2, 20, 1.2) * .06 + noise(114, 40, 400, .5) * .03, .1); cr = np.abs(noise(115, 2, 50, 1.5)); on = np.modf(k * 91.1)[0] > .7; line = sm(.014, .004, cr) * on; H -= line * .3
    st = rgb(.4, .385, .355) * (.78 + .4 * k)[..., None] * (1 + .16 * noise(116, 2, 30, 1) + .16 * noise(117, 60, 500, .2))[..., None]; stain = sm(.25, .7, noise(118, 2, 14, 1.2)); return H, mix(rgb(.1, .085, .065), st * (1 - .3 * stain - .6 * line)[..., None] * (.6 + .4 * top)[..., None], sm(.004, .018, m)[..., None])
def granite():
    H = noise(121, 3, 40, 1.1) * .4 + noise(122, 60, 500, .3) * .3; d, e, k, *_ = cells(70, 70, 123); return H, np.array([(.5, .49, .47), (.36, .355, .35), (.6, .57, .53), (.2, .2, .21)])[(k * 4).astype(int)] * (1 + .15 * noise(124, 4, 60, .8))[..., None]
def shingle():
    H = noise(131, 1, 8, 1.3) * .3; C = rgb(.42, .34, .23) * (1 + .15 * noise(132, 2, 30, 1) + .2 * noise(133, 100, 500, .2))[..., None]
    for n, s, sh, l in ((40, .45, .55, .14), (20, .42, .5, .26), (9, .36, .3, .42)): H, C = pebbles(H, C, n, s, 134 + n, sh, GREY + [(.5, .44, .35), (.42, .36, .3), (.52, .5, .47)], l, .8, .3)
    return H, C
def rock():
    b = noise(141, 1, 40, 1.5); t = yy * 9 + b * 1.3; f = t % 1; i = np.floor(t).astype(int) % 9; g = rng(142).random(9); H = b * .5 + sm(0, .25, f) * .4 * g[i] - sm(.8, 1, f) * .3 + (1 - np.abs(noise(143, 3, 60, 1.3))) * .5 + noise(144, 40, 400, .8) * .12; return H, rgb(1, .97, .92) * (.72 + .3 * g[i] + .3 * noise(145, 2, 60, 1) + .22 * noise(146, 60, 400, .4))[..., None]
def planks():
    n = 7; u = xx * n; i = np.floor(u).astype(int) % n; f = u % 1; g = rng(151); a, b = g.random(n)[i], g.random(n)[i]; bend = noise(152, 1, 10, 1.4, 1, 1) * .25; ring = np.sin((f * 9 + bend * 14 + a * 40) * 2.2) * .5 + noise(153, 4, 400, .6, .12, 6.) * .7; e = np.minimum(f, 1 - f); cut = np.abs((yy + b) % 1 - .5) < .003; H = np.where(e > .025, .6 + ring * .16 + (a - .5) * .3 - .25 * sm(.09, .025, e), .0); H[cut] = 0
    for q in range(9): # knots
        cx, cy = (g.integers(n) + .3 + .4 * g.random()) / n, g.random(); d = np.hypot(((xx - cx + .5) % 1 - .5) / .014, ((yy - cy + .5) % 1 - .5) / .022); H -= .2 * sm(1.2, .8, d); ring = np.where(d < 1.5, -.8 * sm(1.5, .6, d), ring)
    return H, rgb(1, .96, .9) * (.82 + .36 * a + .22 * ring + .1 * noise(154, 40, 400, .4))[..., None] * np.where((e > .02) & ~cut, 1, .28)[..., None]
def ashlar():
    e, ex, ey, k, fu, fv = rows(4, 6, 161, .5, .3); w = noise(162, 10, 100, 1.1) * .012; ex, ey = ex + w, ey + w; m = np.minimum(ex, ey); top = rounded(ex - .02, ey - .02, .09); H = np.where(m > .02, .35 + .5 * top + (k - .5) * .2 + noise(163, 4, 60, 1.1) * .16 * top + noise(164, 60, 400, .5) * .05, .1); return H, rgb(1, .97, .92) * np.where(m > .015, (.8 + .42 * k) * (1 + .16 * noise(165, 2, 40, 1) + .15 * noise(166, 60, 500, .3)) * (.65 + .35 * top), .52)[..., None]
def brick():
    e, ex, ey, k, fu, fv = rows(8, 24, 171, .5, 0.); w = noise(172, 20, 200, .9) * .05; ex, ey = ex + w, ey + w; m = np.minimum(ex, ey); top = rounded(ex - .09, ey - .09, .16); H = np.where(m > .09, .4 + .45 * top + (k - .5) * .22 + noise(173, 40, 400, .6) * .13, .12 + noise(174, 100, 500, .3) * .05); hue = np.array([(1.08, 1, .95), (.86, .84, .84), (1.18, 1.12, 1.05), (.7, .66, .68), (1.02, 1.05, 1.)])[(np.modf(k * 7.7)[0] * 5).astype(int)]
    return H, mix(rgb(1.35, 1.9, 1.98) * (1 + .15 * noise(175, 60, 500, .2))[..., None], hue * (.85 + .3 * np.modf(k * 31.1)[0] + .16 * noise(176, 30, 300, .5))[..., None] * (.7 + .3 * top)[..., None], sm(.05, .12, m)[..., None])
def tiles():
    n, r = 10, 7; u = xx * n; f = u % 1; i = np.floor(u).astype(int) % n; v = (1 - yy) * r; j = np.floor(v).astype(int) % r; fv = v % 1; k = rng(181).random((r, n))[j, i]; wave = np.where(f < .62, np.sqrt(np.clip(1 - ((f - .31) / .33) ** 2, 0, 1)), -.35 * np.sin((f - .62) / .38 * np.pi)); H = wave * .55 + fv * .5 + (k - .5) * .12 - .45 * sm(.06, 0, fv) + noise(182, 40, 300, .7) * .05; return H, rgb(1, .97, .95) * ((.74 + .5 * k) * (1 + .16 * noise(183, 2, 60, .9)) * (.62 + .38 * sm(-.3, .5, wave)) * (1 - .55 * sm(.1, 0, fv)))[..., None]
def thatch():
    H = noise(191, 6, 460, .7, 1, .07) * .7 + noise(192, 1, 10, 1.3) * .2; v = (yy * 5) % 1; H += v * .5 - .4 * sm(.12, 0, 1 - v); return H, rgb(1, .94, .8) * (.8 + .5 * noise(193, 6, 460, .5, 1, .07) + .2 * noise(194, 1, 12, 1) - .3 * sm(.15, 0, 1 - v))[..., None]
def plaster():
    H = noise(201, 1, 12, 1.4) * .45 + noise(202, 12, 90, 1) * .16 + noise(203, 90, 480, .3) * .1; cr = np.abs(noise(204, 2, 40, 1.6)); line = sm(.012, .003, cr) * sm(.2, .6, noise(205, 1, 4, 1) + .2); fall = sm(.5, .58, noise(206, 1, 12, 1.3)); H -= line * .4 + fall * .35; streak = np.clip(noise(207, 4, 120, .8, 1, .12), 0, 1); return H, rgb(1, .985, .96) * (1 + .09 * noise(208, 1, 20, 1) + .06 * noise(209, 60, 400, .2) - .16 * streak - .45 * line - .2 * fall)[..., None]
def concrete():
    e, ex, ey, k, fu, fv = rows(2, 3, 211, 0., 0.); H = .6 + noise(212, 1, 20, 1.2) * .16 + noise(213, 100, 500, .2) * .07 - .5 * sm(.014, .004, e) + (k - .5) * .08; holes = np.hypot((fu - .5) % .5 - .25, (fv - .5) % .5 - .25) ; H -= .5 * sm(.028, .018, holes); d, _, q, *_ = cells(60, 60, 214); H -= (q > .93) * sm(.3, .1, d) * .3; streak = np.clip(noise(215, 3, 90, .9, 1, .1), 0, 1); return H, rgb(1, 1, .985) * ((.86 + .22 * k) * (1 + .13 * noise(216, 1, 24, 1) - .22 * streak) * np.where(e > .008, 1, .5) * (1 - .5 * sm(.03, .018, holes)))[..., None]
def metal():
    n = 5; f = (xx * n) % 1; e = np.minimum(f, 1 - f); r = (yy * 3) % 1; seam = np.minimum(r, 1 - r); riv = np.hypot(np.minimum(f, 1 - f) / .5 - .12, ((yy * 24) % 1 - .5) * .42); H = .5 - .5 * sm(.03, .01, e) - .4 * sm(.012, .004, seam) + .35 * np.sqrt(np.clip(1 - (riv / .075) ** 2, 0, 1)) + noise(221, 1, 10, 1.4) * .12 + noise(222, 10, 400, .7, .1, 4) * .05; rust = sm(.35, .8, noise(223, 1, 40, 1.2) + .5 * sm(.08, .0, seam)); return H, mix(rgb(1, 1, 1) * (1 + .1 * noise(224, 4, 400, .5, .1, 4) + .08 * noise(225, 1, 12, 1))[..., None], rgb(1.1, .7, .45) * (.8 + .4 * noise(226, 20, 300, .6))[..., None], (rust * .6)[..., None]) * np.where(np.minimum(e, seam * 1.5) > .012, 1, .5)[..., None]
def weave():
    n = 48; u, v = xx * n, yy * n; o = (np.floor(u) + np.floor(v)) % 2; a = np.sin((u % 1) * np.pi), np.sin((v % 1) * np.pi); H = np.where(o > 0, a[0] * (.6 + .4 * a[1]), a[1] * (.6 + .4 * a[0])) * .5 + noise(231, 1, 7, 1.5) * .9; return H, rgb(1, 1, 1) * (.82 + .26 * np.where(o > 0, a[0], a[1]) + .1 * noise(232, 2, 30, 1) + .08 * noise(233, 60, 400, .2))[..., None]
def bark():
    u = (xx + noise(241, 1, 16, 1.4) * .03) % 1; d, e, k, *_ = cells(13, 4, 242, u, yy, .95); H = np.clip(e / .22, 0, 1) ** .7 * .8 + noise(243, 6, 300, .8, 1, .25) * .25; return H, rgb(1, .95, .9) * (.5 + .55 * np.clip(e / .2, 0, 1) + .25 * (k - .5) + .2 * noise(244, 6, 400, .5, 1, .3))[..., None]
def fur():
    H = noise(251, 10, 480, .55, 1, .16) * .6 + noise(252, 1, 14, 1.2) * .4; return H, rgb(1, .97, .93) * (.86 + .42 * noise(253, 10, 480, .45, 1, .16) + .16 * noise(254, 1, 12, 1))[..., None]
def plates():
    e, ex, ey, k, fu, fv = rows(3, 4, 261, .5, 0.); H = .5 + .4 * sm(.012, .03, e) + (k > .6) * .12 * sm(.1, .115, np.minimum(ex, ey)); g = np.minimum((fu * 6) % 1, 1 - (fu * 6) % 1); H -= (k < .25) * .22 * sm(.1, .03, g) * (np.minimum(ex, ey) > .12); b = np.hypot(np.abs(fu - .5) * 4 / 3 - .56, np.abs(fv - .5) - .4); H += .16 * sm(.022, .014, b); H += noise(262, 100, 500, .3) * .02; return H, rgb(1, 1, 1.01) * ((.8 + .34 * k) * (1 + .06 * noise(263, 1, 30, 1) + .05 * noise(264, 40, 400, .4, .1, 3)) * np.where(e > .012, 1, .4))[..., None]
def snow():
    H = noise(271, 1, 12, 1.2, .7, 1.5) * .7 + noise(272, 8, 60, 1.3, .5, 1.6) * .22 + noise(273, 100, 500, .2) * .05; return H, rgb(.78, .83, .9) * (1 + .1 * np.clip(H, -1, 1) + .06 * noise(274, 60, 500, .1))[..., None]
def dust():
    H = noise(281, 1, 20, 1.4) * .25 + noise(282, 30, 400, .7) * .06; g = rng(283)
    for i in range(90): r = .008 + .06 * g.random() ** 3; q = np.hypot((xx - g.random() + .5) % 1 - .5, (yy - g.random() + .5) % 1 - .5) / r; H += r * 9 * (np.where(q < 1, -(1 - q * q) * .9, 0) + np.exp(-((q - 1.08) * 4.5) ** 2) * .5)
    C = rgb(1, .98, .95) * (.85 + .3 * np.clip(H, -1, 1) + .12 * noise(284, 30, 400, .4))[..., None]; return pebbles(H, C, 24, .34, 285, .25, [(.9, .88, .84), (.7, .68, .65), (1.05, 1, .95)], .22)
def slate():
    n, r = 7, 11; v = (1 - yy) * r; j = np.floor(v).astype(int) % r; fv = v % 1; u = xx * n + (j % 2) * .5; i = np.floor(u).astype(int) % n; f = u % 1; k = rng(291).random((r, n))[j, i]; e = np.minimum(f, 1 - f); H = fv * .5 + (k - .5) * .2 + noise(292, 4, 200, .9) * .1 - .35 * sm(.03, .01, e) - .5 * sm(.05, 0, fv); return H, rgb(1, 1, 1.03) * ((.72 + .56 * k) * (1 + .2 * noise(293, 4, 200, .7)) * np.where(e > .02, 1, .45) * (1 - .6 * sm(.09, 0, fv)))[..., None]
def marble():
    a = noise(301, 1, 30, 1.5); vein = np.abs(a + .4 * noise(302, 3, 80, 1.3)); H = noise(303, 2, 30, 1.2) * .1 + .6; e, ex, ey, k, fu, fv = rows(2, 3, 304, .5, 0.); H -= .4 * sm(.008, .002, e); return H, rgb(1, .99, .97) * ((.95 + .1 * k) * (1 - .3 * sm(.12, 0, vein) + .06 * noise(305, 2, 20, 1)) * np.where(e > .004, 1, .6))[..., None]
# ---- the order is repeated in skins.ts
ORDER = [turf, path, cart, slabs, mud, setts, gravel, tar, flags, granite, shingle, rock, planks, ashlar, brick, tiles, thatch, plaster, concrete, metal, weave, bark, fur, plates, snow, dust, slate, marble]

def small(a): return a.reshape(OUT, N // OUT, OUT, N // OUT, -1).mean((1, 3))
def main():
    rowsn = -(-len(ORDER) // COLS); col = np.zeros((rowsn * OUT, COLS * OUT, 3)); hei = np.zeros((rowsn * OUT, COLS * OUT))
    for n, f in enumerate(ORDER):
        H, C = f(); lo, hi = np.percentile(H, .3), np.percentile(H, 99.7); H = np.clip((H - lo) / (hi - lo), 0, 1); y, x = n // COLS * OUT, n % COLS * OUT
        walls = f.__name__ in ('turf', 'rock', 'planks', 'ashlar', 'brick', 'tiles', 'thatch', 'plaster', 'concrete', 'metal', 'weave', 'bark', 'fur', 'plates', 'dust', 'slate', 'marble'); C = small(C); C = np.clip(C / 2 if walls else C, 0, 1)
        col[y:y + OUT, x:x + OUT] = np.sqrt(C); hei[y:y + OUT, x:x + OUT] = small(H[..., None])[..., 0]; print(n, f.__name__, 'mean colour', C.mean((0, 1)).round(3), flush=True)
    os.makedirs(ROOT, exist_ok=True); q = int(sys.argv[1]) if len(sys.argv) > 1 else 82
    Image.fromarray((col * 255 + .5).astype('uint8')).save(os.path.join(ROOT, 'road-skins-colour.webp'), quality=q, method=6); Image.fromarray((hei * 255 + .5).astype('uint8')).save(os.path.join(ROOT, 'road-skins-height.webp'), quality=q + 6, method=6)
if __name__ == '__main__': main()
