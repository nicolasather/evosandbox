/* What stands in front of the sky in Kip's home: the village, the sea floor, the weed, and the giant that swims by. Line and flat colour in a
   box of 1600 x 900, from the draft of 02/01/2027. `data-w` counts the houses, so their lights can come on one after another. */
const shell = (x: number, y: number, s: number, lit: boolean, id: number): string => {
  const p = (a: number, r: number) => `${(x + Math.cos(a) * r * s).toFixed(1)},${(y + Math.sin(a) * r * s * 0.82).toFixed(1)}`, P = Math.PI;
  let w = '';
  for (let i = 0; i < 5; i++) { const a = P * (1.14 + i * 0.18); w += `<circle class="win" data-w="${id}" cx="${(x + Math.cos(a) * s * 0.66).toFixed(1)}" cy="${(y + Math.sin(a) * s * 0.5).toFixed(1)}" r="${(s * 0.07).toFixed(1)}" data-lit="${lit ? 1 : 0}"/>`; }
  return `<g><path d="M${p(P, 1)}L${p(P * 1.22, 1)}L${p(P * 1.4, 1.04)}L${p(P * 1.6, 1.04)}L${p(P * 1.78, 1)}L${p(P * 2, 1)}z" fill="#07242c" stroke="#3d99a3" stroke-width="2"/><path d="M${p(P * 1.22, 1)}L${x},${y - s * 0.34}L${p(P * 1.78, 1)}M${p(P * 1.4, 1.04)}L${x},${y - s * 0.34}L${p(P * 1.6, 1.04)}" fill="none" stroke="#2b727c" stroke-width="1.5"/>${w}<path class="win" data-w="${id}" data-lit="${lit ? 1 : 0}" d="M${x - s * 0.14} ${y}v${-s * 0.2}a${s * 0.14} ${s * 0.14} 0 0 1 ${s * 0.28} 0v${s * 0.2}z"/></g>`;
};
const kelp = (x: number, y: number, h: number, k: number): string => {
  let d = `M${x} ${y}`, l = '';
  for (let i = 1; i <= 7; i++) {
    const yy = y - (h * i) / 7, xx = x + Math.sin(i * 1.1 + k) * 12, r = i % 2;
    d += `Q${(x + Math.cos(i + k) * 18).toFixed(1)} ${(yy + h / 14).toFixed(1)} ${xx.toFixed(1)} ${yy.toFixed(1)}`;
    l += `<path d="M${xx.toFixed(1)} ${yy.toFixed(1)}q${r ? 34 : -34} -6 ${r ? 46 : -46} -34q${r ? -34 : 34} 4 ${r ? -46 : 46} 34"/>`;
  }
  return `<g class="kelp" style="animation-delay:${-k}s" fill="#02090c" stroke="#1c5b62" stroke-width="1.5"><path d="${d}" fill="none" stroke="#02090c" stroke-width="9"/>${l}</g>`;
};
/** x, y and size of the seven small houses; the far lights that answer are the windows of all of them. */
const HOUSES: readonly (readonly [number, number, number])[] = [[120, 640, 56], [250, 668, 74], [395, 640, 50], [508, 676, 66], [640, 650, 44], [1010, 640, 46], [1120, 660, 58]];
export const FAR_LIGHTS: readonly (readonly [number, number])[] = Array.from({ length: 20 }, (_, i) => [40 + ((i * 397) % 1520), 560 + ((i * 53) % 46)] as const);

export function kipFront(): string {
  let giant = '<g class="giant" opacity=".9"><path d="M0 360c60-54 190-78 300-50 70 18 120 40 172 30 26-6 40-34 66-38-6 30-4 52 14 82-40-4-62-16-92-14-90 8-150 50-260 48C110 416 40 396 0 360z" fill="#03161d" stroke="#2b7c86" stroke-width="2"/><path d="M180 410c-6 30-34 54-66 62 4-26 14-50 30-68z" fill="#03161d" stroke="#2b7c86" stroke-width="2"/>';
  for (let i = 0; i < 12; i++) giant += `<circle cx="${60 + i * 34}" cy="${(372 - Math.sin((i / 11) * 3.1) * 26).toFixed(1)}" r="4" fill="#ffe2a8"/>`;
  giant += '<circle cx="44" cy="352" r="5" fill="#fff2c8"/></g>';
  return giant + FAR_LIGHTS.map(([x, y], i) => `<circle class="win far" data-w="${i}" data-lit="0" cx="${x}" cy="${y}" r="${(4.5 + (i % 3) * 1.4).toFixed(1)}"/>`).join('')
    + HOUSES.map(([x, y, s], i) => shell(x, y, s, i % 3 === 0, i)).join('')
    + '<path d="M0 900V690c120-34 260-14 420 0s240-20 420-6 260 26 380-4 240-44 380-36v256z" fill="#041319"/><path d="M0 690c120-34 260-14 420 0s240-20 420-6 260 26 380-4 240-44 380-36" fill="none" stroke="#2f7f88" stroke-width="2" opacity=".7"/>'
    + shell(1400, 772, 190, true, 9)
    + '<path d="M560 900c40-90 110-120 210-128 130-12 250 6 380-6 150-12 270 14 450-34V900z" fill="#03090d"/><path d="M560 900c40-90 110-120 210-128 130-12 250 6 380-6 150-12 270 14 450-34" fill="none" stroke="#3f8f96" stroke-width="3" opacity=".7"/>'
    + '<g fill="none" stroke="#d9a765" stroke-width="7"><ellipse cx="735" cy="768" rx="44" ry="13"/><ellipse cx="735" cy="757" rx="38" ry="12"/><path d="M697 757q-30 22-74 16" stroke-linecap="round"/></g>'
    + kelp(60, 920, 330, 1) + kelp(150, 930, 240, 3) + kelp(330, 930, 190, 5) + kelp(1560, 930, 300, 2);
}

/** Grandmother's shawl, in the 100-unit box of a crew rig. It hangs from her body and so goes through her tint with her: these blues come out as
    the reds of the draft (#9c4f43, #3a1614, #d98a78, #b8614f). */
export const SHAWL = '<g transform="translate(23 60) scale(.45)"><path d="M4 8q56 22 112 0l-6 16q-50 18-100 0z" fill="#0a69d7" stroke="#002355" stroke-width="3"/><path d="M16 15q44 15 88 0" fill="none" stroke="#32a5ff" stroke-width="2" stroke-dasharray="5 4"/><path d="M86 22l10 26 12-4-8-26z" fill="#147dff" stroke="#002355" stroke-width="3"/></g>';
export const HAMMER = '<svg viewBox="0 0 60 90"><path d="M30 88V22" stroke="#c98d4f" stroke-width="7" stroke-linecap="round"/><path d="M8 6h38l8 9-8 9H8z" fill="#8fa9ad" stroke="#1b2a30" stroke-width="3"/><path d="M10 9h34" stroke="#e8fbff" stroke-width="3"/></svg>';
/** the three things in the house, drawn large while one is asked about */
export const THINGS: Readonly<Record<string, string>> = {
  hammer: '<path d="M60 108V44"/><path d="M26 22h54l14 13-14 13H26z"/><path d="M30 28h46" stroke="#ffdca6"/>',
  lamp: '<path d="M36 98h48M44 98l-8-38h48l-8 38M60 60V44"/><path d="M60 44c-16-13-3-21 0-34 5 11 16 19 0 34z" stroke="#ffdca6"/>',
  ball: '<circle cx="60" cy="60" r="34"/><path d="M28 48q32 20 64 0M34 82q26-22 52 0" stroke="#ffdca6"/>',
  calendar: '<path d="M26 26h68v72H26zM26 44h68M42 18v14M78 18v14"/><circle cx="74" cy="74" r="12" stroke="#ffdca6"/>',
  chair: '<path d="M36 14l4 46M78 14l-4 46M38 26h38M39 42h36"/><path d="M32 60h52l5 9H27z" stroke="#ffdca6"/><path d="M32 69l-4 37M84 69l4 37"/>',
  rope: '<path d="M8 40Q60 96 112 40"/><circle cx="30" cy="61" r="8" stroke="#ffdca6"/><circle cx="60" cy="68" r="8" stroke="#ffdca6"/><circle cx="90" cy="61" r="8" stroke="#ffdca6"/>',
  bell: '<path d="M60 12v20M32 84q3-52 28-52t28 52z"/><path d="M60 84v20" stroke="#ffdca6"/>',
  paper: '<path d="M34 14h52v88l-12-7-14 8-14-8-12 7z"/><path d="M46 36h6" stroke="#ffdca6"/>',
  line: '<ellipse cx="60" cy="74" rx="36" ry="14"/><ellipse cx="60" cy="62" rx="32" ry="13"/><path d="M28 62Q8 84 20 102M92 62q20-18 12-42" stroke="#ffdca6"/>',
};

/* ── Vex's home: the street in front of the turning city ── */
const dice = (i: number, k = 1): number => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); };
function house(x: number, y: number, w: number, h: number, k: number): string {
  let s = `<path d="M${x} ${y}v${-h}l${w / 2} ${(-w * 0.34).toFixed(1)}l${w / 2} ${(w * 0.34).toFixed(1)}v${h}z" fill="#170d0b" stroke="#d98a4c" stroke-width="2" stroke-opacity=".75"/>`; const c = Math.floor(w / 34), r = Math.floor(h / 46);
  for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) s += `<rect class="win" data-w="${(i + j + k) % 6}" data-lit="${dice(i + j * 7 + k * 13) > 0.35 ? 1 : 0}" x="${(x + 12 + (i * (w - 16)) / c).toFixed(1)}" y="${y - h + 16 + j * 46}" width="17" height="25"/>`;
  return s;
}
export function vexFront(): string {
  let s = ([[-10, 840, 150, 190], [140, 850, 120, 130], [262, 850, 150, 230], [412, 850, 96, 110], [1230, 850, 110, 150], [1340, 850, 140, 240], [1480, 850, 140, 170]] as const).map((h, k) => house(h[0], h[1], h[2], h[3], k)).join('');
  s += '<path d="M410 640C620 720 900 730 1232 640" fill="none" stroke="#3a2018" stroke-width="3"/>';
  for (let i = 1; i < 15; i++) { const t = i / 15; s += `<circle cx="${(410 + 822 * t).toFixed(1)}" cy="${(648 + 312 * t * (1 - t)).toFixed(1)}" r="6" fill="${['#ffd27a', '#ff9a6b', '#ffe9c4'][i % 3]}"/>`; }
  return s + '<path d="M0 900V838c300-22 560-34 800-34s520 12 800 34v62z" fill="#0c0809"/><path d="M0 838c300-22 560-34 800-34s520 12 800 34" fill="none" stroke="#e09a5a" stroke-width="3" opacity=".8"/>'
    + '<g stroke="#e9a663" stroke-width="2.5" stroke-linejoin="round"><path d="M952 812V694q32-14 64 0v58h46q8 0 8 9v51h-12v-40h-82v40z" fill="#3a2118"/><path d="M966 706v44h36v-44q-18-8-36 0z" fill="#54301f"/></g>'
    + '<g><rect x="1352" y="700" width="56" height="62" fill="#efe3c8" stroke="#4b3a28" stroke-width="3"/><path d="M1352 716h56" stroke="#b5432f" stroke-width="7"/><circle cx="1388" cy="742" r="9" fill="none" stroke="#b5432f" stroke-width="3"/></g>'
    + '<circle cx="600" cy="330" r="17" fill="#e4572e" stroke="#ffd0a0" stroke-width="2"/><circle class="ball" r="13" fill="#e4572e" stroke="#ffd0a0" stroke-width="2"/>';
}
/* ── Orra's home: a rope of names over the clouds, houses that hang from balloons ── */
const lantern = (x: number, y: number, k: number, t: number, i: number): string => `<g transform="translate(${x} ${y}) scale(${k})"><g class="floats" style="animation-delay:${-t}s"><path d="M-70 -40C-96-130-40-196 0-196S96-130 70-40L34 6h-68z" fill="#8a4526" stroke="#ffd48a" stroke-width="3"/><path d="M-34-186C-52-120-44-60-24 2M34-186C52-120 44-60 24 2M0-196V4" fill="none" stroke="#ffcf87" stroke-width="2" opacity=".7"/><path d="M-30 6l-10 40M30 6l10 40" stroke="#ffcf87" stroke-width="3"/><path d="M-58 46h116l-14 62h-88z" fill="#3b1a1c" stroke="#ffcf87" stroke-width="3"/><path class="win" data-w="${i}" data-lit="1" d="M-36 60h26v26h-26zM10 60h26v26h-26z"/><g class="sways"><path d="M0 108v26" stroke="#ffcf87" stroke-width="2"/><path d="M-14 158q2-26 14-26t14 26z" fill="#ffcf87"/></g></g></g>`;
/** how high the rope hangs */
export const ropeAt = (x: number): number => 650 - ((x - 800) / 800) ** 2 * 250;
/** the one place on the rope with no knot in it */
export const GAP_X = 1162;
export function orraFront(): string {
  let d = '', k = '', b = ''; for (let x = -20; x <= 1620; x += 20) d += `${d ? 'L' : 'M'}${x} ${ropeAt(x).toFixed(1)}`;
  for (let i = 0; i < 16; i++) { const x = 40 + i * 102; k += `<circle ${i === 11 ? 'class="last"' : `class="name" data-n="${i}"`} cx="${x}" cy="${ropeAt(x).toFixed(1)}" r="${i % 3 ? 10 : 13}" fill="#6b3a24" stroke="#ffcf87" stroke-width="3"/>`; }
  for (let i = 0; i < 9; i++) b += `<g class="floats" style="animation-delay:${-i}s"><path d="M${(650 + i * 34 + dice(i) * 20).toFixed(1)} ${(300 + dice(i, 2) * 60).toFixed(1)}q9-12 18 0q-9 5-18 0m4 3l-2 12m6-11v14m5-13l2 11" fill="#ffe9bd" stroke="#ffe9bd" stroke-width="1.6" opacity=".85"/></g>`;
  return lantern(150, 420, 0.62, 2, 0) + lantern(370, 330, 0.36, 5, 1) + lantern(560, 390, 0.24, 1, 2) + lantern(1480, 690, 0.95, 3, 3) + b
    + `<path d="${d}" fill="none" stroke="#3a1a18" stroke-width="12"/><path d="${d}" fill="none" stroke="#e9a863" stroke-width="5" stroke-dasharray="11 6"/>${k}<g class="sways" style="animation-duration:5s"><path d="M330 566v26" stroke="#ffcf87" stroke-width="3"/><path d="M298 592h64v84l-14-6-18 7-16-7-16 6z" fill="#fff3d6" stroke="#8a4526" stroke-width="3"/><text class="page" x="330" y="640" text-anchor="middle">1. Mother.</text></g>`;
}
/** what the two others of the families wear, over the rig */
export const APRON = '<svg viewBox="0 0 80 90"><path d="M14 4h52l8 62q-34 14-68 0z" fill="#efe3c8" stroke="#4b3a28" stroke-width="3"/><path d="M26 34h28v18H26z" fill="none" stroke="#a98f67" stroke-width="3"/></svg>';
export const RIBBON = '<svg viewBox="0 0 200 120"><path d="M4 70C40 20 70 92 100 62S160 20 196 58" fill="none" stroke="#ffd48a" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M14 92C50 52 76 110 104 84S160 52 188 86" fill="none" stroke="#ff9d6b" stroke-width="4" stroke-linecap="round" opacity=".75"/></svg>';
