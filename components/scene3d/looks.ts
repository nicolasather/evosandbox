/* How each theme draws the living background. A theme's own colours are read from the page (paper, ink, accent), so a new theme works
   without a line here; what is listed is its manner. */
export interface Look {
  /** how much of the things' own colour stays (above 1: more than real) */ hue: number; /** strength of the picture on the page */ light: number; /** strength of the outlines */ line: number; /** pen strokes in the shade */ hatch: number;
  grain: number; /** steps of colour, 0 = smooth */ steps: number; /** size of a picture point, 1 = fine */ pixel: number; /** how unsteady the hand is */ wobble: number;
  /** thickness of a line in px */ pen: number; /** lines drawn in two colours of light instead of ink */ duo?: number; glow: number; /** the page showing through in the middle, where the pieces lie */ veil: number; contrast: number;
}
const BASE: Look = { hue: 0.8, light: 0.6, line: 0.42, hatch: 0.3, grain: 0.03, steps: 0, pixel: 1, wobble: 0.6, pen: 1.5, glow: 0.9, veil: 0.16, contrast: 1 };
export const LOOKS: Record<string, Partial<Look>> = {
  light: { hue: 1.02, light: 0.92, line: 0.62, hatch: 0.34, grain: 0.03, veil: 0.12, glow: 0.7, contrast: 1.05 },
  dark: { hue: 0.96, light: 0.8, line: 0.36, veil: 0.12, contrast: 1.04 },
  neon: { hue: 0.8, light: 0.5, line: 0.85, duo: 0.85, hatch: 0, wobble: 0, pen: 1.4, glow: 1.7, grain: 0.015 },
  ember: { hue: 0.74, light: 0.8, veil: 0.12, line: 0.38 }, verdant: { hue: 0.78, light: 0.8, veil: 0.12, line: 0.38 }, glacier: { hue: 0.74, light: 0.8, veil: 0.12, line: 0.38 }, bronze: { hue: 0.7, light: 0.8, veil: 0.12, line: 0.4 }, dusk: { hue: 0.78, light: 0.8, veil: 0.12, line: 0.38 },
  pixel: { hue: 1.15, light: 0.78, line: 0.5, hatch: 0, grain: 0, steps: 6, pixel: 4, wobble: 0, glow: 0.8, veil: 0.1, contrast: 1.12 },
  cartoon: { hue: 1.3, light: 0.96, line: 1, hatch: 0, grain: 0, steps: 5, wobble: 0.35, pen: 2.6, veil: 0.12, contrast: 1.05 },
};
export const lookOf = (theme: string): Look => ({ ...BASE, ...LOOKS[theme] });
