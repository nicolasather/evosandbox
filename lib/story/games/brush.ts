/* BRUSH — one thing lies under a patch of earth, three pictures wait below it. Brush, and say which it is as early as you dare.
   The rules only: no drawing, no clock of its own, so they can be tested. Sizes are in the patch's own pixels. */

export const PATCH = { w: 560, h: 400 } as const;
export const CELL = 8;
export const COLS = PATCH.w / CELL, ROWS = PATCH.h / CELL;
/** how wide a stroke cleans */
export const BRUSH = 46;
/** the earth falls away by itself after this, and only one star is left */
export const SECONDS = 40;
/** a cell of hard earth wants a second pass: this long after the first, so that one slow stroke is still one pass */
export const PASS_MS = 220;

export interface Dirt {
  /** passes still needed: 0 clean, 1 loose, 2 hard */
  left: Uint8Array;
  hard: Uint8Array;
  touched: Float64Array;
  /** cells where the thing itself lies */
  thing: Uint8Array;
  things: number;
  shown: number;
}

/** `hardAt` says where the earth is hard; `thingAt` where the thing lies. Both are asked once per cell, at its middle. */
export function newDirt(hardAt: (x: number, y: number) => boolean, thingAt: (x: number, y: number) => boolean): Dirt {
  const n = COLS * ROWS, d: Dirt = { left: new Uint8Array(n), hard: new Uint8Array(n), touched: new Float64Array(n).fill(-1e9), thing: new Uint8Array(n), things: 0, shown: 0 };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c, x = (c + 0.5) * CELL, y = (r + 0.5) * CELL;
    d.hard[i] = hardAt(x, y) ? 1 : 0;
    d.left[i] = d.hard[i] ? 2 : 1;
    if (thingAt(x, y)) { d.thing[i] = 1; d.things++; }
  }
  return d;
}

/** One stroke from a to b. Tells which cells gave way, and to what: 1 = the loose earth went, 0 = clean. */
export function brush(d: Dirt, ax: number, ay: number, bx: number, by: number, now: number, each: (cell: number, left: number) => void): void {
  const R = BRUSH / 2, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const c0 = Math.max(0, Math.floor((Math.min(ax, bx) - R) / CELL)), c1 = Math.min(COLS - 1, Math.floor((Math.max(ax, bx) + R) / CELL));
  const r0 = Math.max(0, Math.floor((Math.min(ay, by) - R) / CELL)), r1 = Math.min(ROWS - 1, Math.floor((Math.max(ay, by) + R) / CELL));
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const i = r * COLS + c; if (!d.left[i]) continue;
    const x = (c + 0.5) * CELL, y = (r + 0.5) * CELL, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0;
    if (Math.hypot(ax + dx * t - x, ay + dy * t - y) > R) continue;
    const fresh = now - d.touched[i] > PASS_MS;
    d.touched[i] = now;
    if (!fresh) continue;
    d.left[i]--;
    if (!d.left[i] && d.thing[i]) d.shown++;
    each(i, d.left[i]);
  }
}

/** How much of the thing can be seen, 0 to 1. */
export const shown = (d: Dirt): number => (d.things ? d.shown / d.things : 0);

/** Three stars under a third, two under 60%, one after that, none when the answer is wrong. */
export function stars(right: boolean, share: number, timeUp = false): 0 | 1 | 2 | 3 {
  if (!right) return 0;
  if (timeUp) return 1;
  return share < 0.3 ? 3 : share < 0.6 ? 2 : 1;
}

/** A silhouette as a coarse grid of 0 and 1. Two that overlap too much would make the game a guess. */
export function alike(a: Uint8Array, b: Uint8Array): number {
  let both = 0, any = 0;
  for (let i = 0; i < a.length; i++) { if (a[i] && b[i]) both++; if (a[i] || b[i]) any++; }
  return any ? both / any : 1;
}

export interface Candidate { id: string; cat: string; shape: Uint8Array }
/** The thing and two others: of different kinds while there are enough kinds, and never of nearly the same shape. */
export function pickThree<T extends Candidate>(pool: readonly T[], rnd: () => number, last?: string): { thing: T; choices: T[] } | null {
  const deck = [...pool];
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  for (const [kinds, most] of [[true, 0.5], [false, 0.5], [false, 0.7]] as const) for (const thing of deck) {
    if (thing.id === last) continue;
    const out = [thing];
    for (const o of deck) {
      if (out.length === 3) break;
      if (out.includes(o) || (kinds && out.some(x => x.cat === o.cat)) || out.some(x => alike(x.shape, o.shape) > most)) continue;
      out.push(o);
    }
    if (out.length === 3) {
      const choices = [...out];
      for (let i = 2; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
      return { thing, choices };
    }
  }
  return null;
}
