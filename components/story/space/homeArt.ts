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
  line: '<ellipse cx="60" cy="74" rx="36" ry="14"/><ellipse cx="60" cy="62" rx="32" ry="13"/><path d="M28 62Q8 84 20 102M92 62q20-18 12-42" stroke="#ffdca6"/>',
};
