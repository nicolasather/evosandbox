/** Where a head is turned: -1 (left, up) to 1 (right, down). */
export interface Turn { x: number; y: number }
/** px at which a head is turned half way: near things turn it a lot, far ones never past its neck */
const HALF = 230;
/** How far a head turns towards something `dx`, `dy` px away from it. Pure. */
export function headTurn(dx: number, dy: number): Turn {
  const d = Math.hypot(dx, dy); if (d < 1) return { x: 0, y: 0 };
  const k = d / (d + HALF) / d; // direction × how far
  return { x: Math.max(-1, Math.min(1, dx * k * 1.25)), y: Math.max(-1, Math.min(1, dy * k * 1.25)) };
}
