import type { HeatTreatmentOutcome } from './heatTreatment';

const mix = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
/* cold grey chert, then the order in which a glowing body really goes: dull red, cherry, orange, yellow */
const GLOW = [[132, 126, 118], [138, 96, 82], [168, 48, 30], [222, 78, 26], [255, 146, 48], [255, 210, 122]] as const;
/** what the stone looks like once it is cold again */
const AFTER: Record<HeatTreatmentOutcome, readonly number[]> = { underfired: GLOW[0], success: [176, 106, 92], 'thermal-shock': [140, 104, 94], overheated: [112, 98, 92] };

/** `heat` 0–1, `shade` −1…1 (a facet turned to or from the light) → css colour */
export function stoneColour(heat: number, end: HeatTreatmentOutcome | null, shade: number): string {
  const h = Math.max(0, Math.min(1, heat)) * (GLOW.length - 1), i = Math.min(GLOW.length - 2, Math.floor(h));
  let c: readonly number[] = end ? AFTER[end] : mix(GLOW[i], GLOW[i + 1], h - i);
  const s = shade * (1 - Math.max(0, Math.min(1, heat)) * .55) * (end === 'success' ? 1.5 : 1); // what glows by itself has flatter shadows; a glossy face has sharper ones
  c = s > 0 ? mix(c, [255, 246, 232], Math.min(1, s)) : mix(c, [22, 16, 18], Math.min(1, -s * 1.6));
  return `rgb(${c.map(v => Math.round(v)).join(' ')})`;
}
