/* A creature is solid: it can stand against a piece or go round it, never through it. Pure geometry, so it can be tested
   without a screen. The stage asks each frame: "I was here, the animation wants me there — where can I actually be?" */

export interface Circle { x: number; y: number; r: number }
export interface Pt2 { x: number; y: number }
export interface View { w: number; h: number }

/** longest single move that is checked in one go; far smaller than any piece, so nothing can be jumped over */
const STRIDE = 6;

/** how deep (px) a creature of radius `r` at `p` is inside the worst solid; 0 = clear */
export function overlap(p: Pt2, r: number, solids: readonly Circle[]): number {
  let worst = 0;
  for (const c of solids) worst = Math.max(worst, r + c.r - Math.hypot(p.x - c.x, p.y - c.y));
  return worst;
}

/** push a point out of every solid (and keep it on the screen) */
function project(p: Pt2, r: number, solids: readonly Circle[], view: View): Pt2 {
  let { x, y } = p;
  for (let pass = 0; pass < 8; pass++) {
    let moved = false;
    x = Math.max(r, Math.min(view.w - r, x));
    y = Math.max(r, Math.min(view.h - r, y));
    for (const c of solids) {
      const dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy), min = r + c.r;
      if (d >= min - 0.05) continue;
      // dead centre: leave upwards
      const n = d < 0.01 ? { x: 0, y: -1 } : { x: dx / d, y: dy / d };
      x = c.x + n.x * min; y = c.y + n.y * min; moved = true;
    }
    if (!moved) break;
  }
  return { x, y };
}

/** can a creature of radius `r` go from a to b in a straight line? */
function clear(a: Pt2, b: Pt2, r: number, solids: readonly Circle[]): boolean {
  const vx = b.x - a.x, vy = b.y - a.y, len2 = vx * vx + vy * vy;
  for (const c of solids) {
    const t = len2 ? Math.max(0, Math.min(1, ((c.x - a.x) * vx + (c.y - a.y) * vy) / len2)) : 0;
    if (Math.hypot(a.x + vx * t - c.x, a.y + vy * t - c.y) < r + c.r - 0.6) return false;
  }
  return true;
}

const CELL = 16;

/** the next point to head for on a way round the solids (a breadth-first walk on a coarse grid), or null if walled in */
function detour(from: Pt2, goal: Pt2, r: number, solids: readonly Circle[], view: View): Pt2 | null {
  const cols = Math.ceil(view.w / CELL), rows = Math.ceil(view.h / CELL);
  const at = (i: number): Pt2 => ({ x: (i % cols + 0.5) * CELL, y: (Math.floor(i / cols) + 0.5) * CELL });
  const cellOf = (p: Pt2) => Math.max(0, Math.min(rows - 1, Math.floor(p.y / CELL))) * cols + Math.max(0, Math.min(cols - 1, Math.floor(p.x / CELL)));
  const blocked = new Uint8Array(cols * rows);
  for (let i = 0; i < blocked.length; i++) if (overlap(at(i), r, solids) > 0.6) blocked[i] = 1;
  const start = cellOf(from), end = cellOf(goal);
  blocked[start] = 0; blocked[end] = 0;
  const next = new Int32Array(cols * rows).fill(-1); // the step from a cell towards the goal
  next[end] = end;
  const queue = [end];
  for (let head = 0; head < queue.length && next[start] < 0; head++) {
    const i = queue[head], x = i % cols, y = Math.floor(i / cols);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
      const nx = x + dx, ny = y + dy, j = ny * cols + nx;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || blocked[j] || next[j] >= 0) continue;
      if (dx && dy && (blocked[y * cols + nx] || blocked[ny * cols + x])) continue; // no cutting corners
      next[j] = i; queue.push(j);
    }
  }
  if (next[start] < 0) return null;
  // head for the farthest point of the way that is in plain sight
  let best = at(next[start]);
  for (let i = next[start]; ; i = next[i]) {
    const p = i === end ? goal : at(i);
    if (!clear(from, p, r, solids)) break;
    best = p;
    if (i === end) break;
  }
  return best;
}

/** Where the creature gets to this frame, moving at most `maxStep` from `at` towards `want` without entering a solid. */
export function steer(at: Pt2, want: Pt2, r: number, solids: readonly Circle[], maxStep: number, view: View): Pt2 {
  if (!solids.length) return { x: want.x, y: want.y };
  let p = project(at, r, solids, view);
  // a wanted spot inside a piece means "as near as you can get"
  const goal = project(want, r, solids, view);
  let left = maxStep;
  for (let leg = 0; leg < 4 && left > 0.05; leg++) {
    const to = clear(p, goal, r, solids) ? goal : detour(p, goal, r, solids, view);
    if (!to) break;
    const dist = Math.hypot(to.x - p.x, to.y - p.y);
    if (dist < 0.05) break;
    const go = Math.min(left, dist), ux = (to.x - p.x) / dist, uy = (to.y - p.y) / dist;
    for (let done = 0; done < go - 0.01; done += STRIDE) {
      const s = Math.min(STRIDE, go - done);
      p = project({ x: p.x + ux * s, y: p.y + uy * s }, r, solids, view);
    }
    left -= go;
    if (to === goal) break;
  }
  return p;
}
