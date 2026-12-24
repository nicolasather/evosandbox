/* How each theme draws the living background. A theme's own colours are read from the page (paper, ink, accent), so a new theme works
   without a line here; what is listed is its manner. */
export interface Look {
  /** how much of the things' own colour stays (above 1: more than real) */ hue: number; /** strength of the picture on the page */ light: number; /** strength of the outlines */ line: number; /** pen strokes in the shade */ hatch: number;
  grain: number; /** steps of colour, 0 = smooth */ steps: number; /** size of a picture point, 1 = fine */ pixel: number; /** how unsteady the hand is */ wobble: number;
  /** thickness of a line in px */ pen: number; /** lines drawn in two colours of light instead of ink */ duo?: number; glow: number; /** the page showing through in the middle, where the pieces lie */ veil: number; contrast: number;
  /** the light of the theme: five colours, from the deepest shade to the brightest place */ tone?: readonly [string, string, string, string, string]; /** how far it takes over, 0 – 1 */ grade?: number;
}
const BASE: Look = { hue: 0.8, light: 0.6, line: 0.42, hatch: 0.3, grain: 0.03, steps: 0, pixel: 1, wobble: 0.6, pen: 1.5, glow: 0.9, veil: 0.16, contrast: 1 };
export const LOOKS: Record<string, Partial<Look>> = {
  light: { hue: 1.02, light: 0.92, line: 0.62, hatch: 0.34, grain: 0.03, veil: 0.12, glow: 0.7, contrast: 1.05 },
  dark: { hue: 0.96, light: 0.8, line: 0.36, veil: 0.12, contrast: 1.04 },
  neon: { hue: 1.2, light: 0.66, line: 0.95, duo: 0.95, hatch: 0, wobble: 0, pen: 1.6, glow: 2.2, grain: 0.012, veil: 0.05, contrast: 1.18, tone: ['#040312', '#210d5c', '#9e1a8f', '#ff6b6b', '#ffe09e'], grade: 0.7 },
  ember: { hue: 0.74, light: 0.8, veil: 0.12, line: 0.38, tone: ['#0d0302', '#4a120a', '#a8381a', '#ee8a3c', '#ffe2b0'], grade: 0.5 }, verdant: { hue: 0.78, light: 0.8, veil: 0.12, line: 0.38, tone: ['#030a06', '#0f3a26', '#3d7a45', '#a3c46a', '#f1f2c4'], grade: 0.46 }, glacier: { hue: 0.74, light: 0.8, veil: 0.12, line: 0.38, tone: ['#040a14', '#123456', '#3f7da6', '#9fd0e6', '#f4fbff'], grade: 0.52 }, bronze: { hue: 0.7, light: 0.8, veil: 0.12, line: 0.4, tone: ['#0b0603', '#3d2410', '#8a5a26', '#d3a05a', '#fbe8c4'], grade: 0.5 }, dusk: { hue: 0.78, light: 0.8, veil: 0.12, line: 0.38, tone: ['#07051a', '#2a1c5e', '#7a4aa0', '#e08aa8', '#ffe3cf'], grade: 0.5 },
  pixel: { hue: 1.15, light: 0.78, line: 0.5, hatch: 0, grain: 0, steps: 6, pixel: 4, wobble: 0, glow: 0.8, veil: 0.1, contrast: 1.12 },
  cartoon: { hue: 1.3, light: 0.96, line: 1, hatch: 0, grain: 0, steps: 5, wobble: 0.35, pen: 2.6, veil: 0.12, contrast: 1.05 },
};
export const lookOf = (theme: string): Look => ({ ...BASE, ...LOOKS[theme] });
