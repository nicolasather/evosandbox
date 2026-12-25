/* How each theme holds the pen. The colours are the theme's own, read from the page (paper, ink, accent), so a new theme works without
   a line here; what is listed is its manner. Whatever the theme, the background stays a line drawing: nothing is painted in. */
export interface Look {
  /** strength of the strokes */ line: number; /** thickness of the pen in px */ pen: number; /** how far a body's lit (on light paper: its dark) side differs from the page */ tone: number; /** how much of the things' own colour lies on them */ hue: number; /** strokes in the shade */ hatch: number;
  /** how unsteady the hand is, px */ wobble: number; /** light about the strokes */ glow: number; /** strokes in two colours of light instead of ink */ duo: number; /** how much the sky colours the page */ wash: number; /** how far the strokes step back in the middle, where the pieces lie */ veil: number;
  /** size of a picture point, 1 = as fine as the screen */ pixel: number; /** steps of colour, 0 = smooth */ steps: number;
}
const BASE: Look = { line: 0.74, pen: 1.25, tone: 0.055, hue: 0.03, hatch: 0.4, wobble: 0.55, glow: 0, duo: 0, wash: 0.08, veil: 0.52, pixel: 1, steps: 0 };
export const LOOKS: Record<string, Partial<Look>> = {
  light: { line: 0.82, pen: 1.2, tone: 0.07, hue: 0.07, hatch: 0.5, wash: 0.16 },
  neon: { line: 0.62, pen: 1.2, tone: 0.05, wobble: 0, glow: 0.35, duo: 0.5, hatch: 0.2, veil: 0.62 },
  pixel: { line: 0.75, veil: 0.55, pen: 1.6, tone: 0.09, hue: 0.1, hatch: 0, wobble: 0 },
  cartoon: { line: 0.7, pen: 1.9, tone: 0.05, hue: 0.26, hatch: 0, wobble: 0.35, wash: 0.12, veil: 0.6 },
};
export const lookOf = (theme: string): Look => ({ ...BASE, ...LOOKS[theme] });
