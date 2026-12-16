/* Colours for procedural art. Everything is derived from the item's colour (real-world when known,
   otherwise the family's first palette colour), so one item never mixes unrelated hues. */

const HEX = /^#[0-9A-Fa-f]{6}$/;

export interface Palette {
  base: string;     // main body
  light: string;    // highlight
  shade: string;    // form shadow
  dark: string;     // outline / deep detail
  accent: string;   // secondary material
  paper: string;    // pale detail
}

const toRgb = (hex: string): [number, number, number] => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const toHex = (rgb: number[]) => '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();

export const mix = (a: string, b: string, t: number): string => {
  const [ar, ag, ab] = toRgb(a), [br, bg, bb] = toRgb(b);
  return toHex([ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t]);
};

/** Builds the palette. `base` is the item colour; `family` is the family palette (hex strings). */
export function paletteFor(base: string, family: readonly string[]): Palette {
  if (!HEX.test(base)) throw new Error('base colour must be #RRGGBB');
  const fam = family.filter(h => HEX.test(h));
  const accent = fam[1] ?? mix(base, '#FFFFFF', 0.3);
  const paper = fam[3] ?? '#E9E5DD';
  return {
    base: base.toUpperCase(),
    light: mix(base, '#FFFFFF', 0.28),
    shade: mix(base, '#000000', 0.22),
    dark: '#271F2C',   // the outline colour used across the game's line art
    accent,
    paper,
  };
}
