/* A BODY IN THE AIR, as light as a balloon. Pure: no screen, no clock. The crew's floating scenes (float.ts) are made of this:
   what lifts it, what holds it back, how it meets a wall, a floating piece or a sharp point, and how it goes when the air rushes out. */
import type { RClass } from '../processing/reactions';

export interface V2 { x: number; y: number }
/** `air` 0 empty … 1 full (hot air makes it more than 1). `r` is how round it is when it is full. */
export interface Air { x: number; y: number; vx: number; vy: number; r: number; air: number; /** what it carries: water weighs it down */ load: number }
/** `cards`: what lies over the picture and cannot be flown behind (the middle of each, and its size) */
export interface Card { x: number; y: number; w: number; h: number }
export interface Room { left: number; right: number; top: number; floor: number; cards?: readonly Card[] }

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** how big it is now */
export const radius = (a: Air): number => a.r * (0.62 + 0.38 * clamp(a.air, 0, 1.15));
/** a balloon three fifths full hangs in the air; fuller it rises, emptier it sinks */
export const lift = (a: Air): number => clamp(a.air - 0.6 - a.load, -0.6, 0.6) * 190;

/** Against the cards: it is moved out over the nearest edge, not faster than `most` px (a card may come up where it is just now), and turned back. */
function cards(a: V2 & { vx: number; vy: number }, r: number, room: Room, keep: number, most: number): { hit: number; n: V2 } {
  let hit = 0; let n = { x: 0, y: 0 };
  for (const c of room.cards ?? []) {
    const qx = clamp(a.x, c.x - c.w / 2, c.x + c.w / 2), qy = clamp(a.y, c.y - c.h / 2, c.y + c.h / 2); let dx = a.x - qx, dy = a.y - qy, d = Math.hypot(dx, dy); if (d >= r) continue; let over = r - d;
    if (d < 0.01) { const sx = c.w / 2 - Math.abs(a.x - c.x), sy = c.h / 2 - Math.abs(a.y - c.y); if (sx < sy) { dx = a.x < c.x ? -1 : 1; dy = 0; over = r + sx; } else { dx = 0; dy = a.y < c.y ? -1 : 1; over = r + sy; } d = 1; }
    n = { x: dx / d, y: dy / d }; const by = Math.min(over, most), v = a.vx * n.x + a.vy * n.y; a.x += n.x * by; a.y += n.y * by; if (v < 0) { hit = Math.max(hit, -v); a.vx -= (1 + keep) * v * n.x; a.vy -= (1 + keep) * v * n.y; }
  }
  return { hit, n };
}

/** One step. `wind` is a push in px/s². Says how hard it met a side of the room (0 = not at all) and which way that pushed it. */
export function drift(a: Air, dt: number, wind: V2, room: Room): { hit: number; n: V2 } {
  const drag = Math.exp(-1.05 * dt); a.vx = (a.vx + wind.x * dt) * drag; a.vy = (a.vy + (wind.y - lift(a)) * dt) * drag; a.x += a.vx * dt; a.y += a.vy * dt;
  const r = radius(a); let hit = 0; const n = { x: 0, y: 0 };
  if (a.x < room.left + r) { a.x = room.left + r; if (a.vx < 0) { hit = Math.max(hit, -a.vx); n.x = 1; a.vx *= -0.72; } } else if (a.x > room.right - r) { a.x = room.right - r; if (a.vx > 0) { hit = Math.max(hit, a.vx); n.x = -1; a.vx *= -0.72; } }
  if (a.y < room.top + r) { a.y = room.top + r; if (a.vy < 0) { hit = Math.max(hit, -a.vy); n.y = 1; a.vy *= -0.5; } } else if (a.y > room.floor - r) { a.y = room.floor - r; if (a.vy > 0) { hit = Math.max(hit, a.vy); n.y = -1; a.vy *= -0.6; } }
  const c = cards(a, r, room, 0.7, 9); return c.hit > hit ? c : { hit, n };
}

export interface Lump { x: number; y: number; vx: number; vy: number; r: number; /** how much it weighs against a full balloon */ mass: number; /** it cannot give way */ fixed?: boolean }
/** Two round things meet. Both are moved apart and share the blow by their weight; what one loses the other gets. Returns the blow in px/s, or 0. */
export function meet(a: Air, b: Lump, spring = 0.75): { hit: number; n: V2 } {
  const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1, over = radius(a) + b.r - d, n = { x: dx / d, y: dy / d }; if (over <= 0) return { hit: 0, n };
  const mb = b.fixed ? 1e6 : b.mass, share = mb / (1 + mb); a.x += n.x * over * share; a.y += n.y * over * share; if (!b.fixed) { b.x -= n.x * over * (1 - share); b.y -= n.y * over * (1 - share); }
  const v = (a.vx - b.vx) * n.x + (a.vy - b.vy) * n.y; if (v >= 0) return { hit: 0, n };
  const j = (-(1 + spring) * v) / (1 + 1 / mb); a.vx += j * n.x; a.vy += j * n.y; if (!b.fixed) { b.vx -= (j / mb) * n.x; b.vy -= (j / mb) * n.y; }
  return { hit: -v, n };
}

/** Let go: the air rushes out behind and it goes where its nose points, and its nose will not keep still. `turn` −1 … 1 is the whim of the moment. */
export interface Jet extends Air { nose: number; veer: number }
export function rush(j: Jet, dt: number, turn: number, room: Room): { hit: number; n: V2 } {
  j.air = Math.max(0, j.air - dt * (0.26 + 0.2 * j.air)); j.veer += (turn * 13 - j.veer * 1.5) * dt * 4; j.veer = clamp(j.veer, -8, 8); j.nose += j.veer * dt;
  const v = 250 + 520 * Math.sqrt(j.air), k = 1 - Math.exp(-dt * 8); j.vx += (Math.cos(j.nose) * v - j.vx) * k; j.vy += (Math.sin(j.nose) * v - j.vy) * k; j.x += j.vx * dt; j.y += j.vy * dt;
  const r = radius(j) * 0.8; let hit = 0; const n = { x: 0, y: 0 };
  if (j.x < room.left + r || j.x > room.right - r) { n.x = j.x < room.left + r ? 1 : -1; j.x = clamp(j.x, room.left + r, room.right - r); if (j.vx * n.x < 0) { hit = Math.abs(j.vx); j.vx *= -1; j.nose = Math.PI - j.nose; j.veer *= -0.4; } }
  if (j.y < room.top + r || j.y > room.floor - r) { n.y = j.y < room.top + r ? 1 : -1; j.y = clamp(j.y, room.top + r, room.floor - r); if (j.vy * n.y < 0) { hit = Math.max(hit, Math.abs(j.vy)); j.vy *= -1; j.nose = -j.nose; j.veer *= -0.4; } }
  const c = cards(j, r, room, 1, 30); if (c.hit) { j.nose = Math.atan2(j.vy, j.vx); j.veer *= -0.4; } return c.hit > hit ? c : { hit, n };
}

/** what a thing does to somebody full of air */
export type Touch = 'sharp' | 'hot' | 'wet' | 'cling' | 'hard' | 'glass' | 'tickle' | 'zap' | 'light';
const TOUCH: Record<RClass, Touch> = {
  mineral: 'hard', wood: 'hard', bone: 'light', fibre: 'cling', earth: 'hard', liquid: 'wet', flame: 'hot', living: 'tickle', tool: 'sharp', edge: 'sharp', place: 'hard', idea: 'light', metal: 'hard', glass: 'glass', machine: 'hard', energy: 'zap', signal: 'zap',
};
export const touchOf = (cls: string | undefined): Touch => TOUCH[cls as RClass] ?? 'light';
/** The class of a piece as somebody full of air would see it: whatever has a point has a point, whatever is on fire is on fire, what it is made of comes after that. */
export function feltClass(cls: string, name: string, props = '', warm = false): string {
  if (warm || cls === 'flame' || /\b(fire|flame|torch|ember|coals?|lava|candle|hearth|campfire|wildfire|burning|heated)\b/.test(name)) return 'flame';
  return /\bsharp\b/.test(props) || /\b(needle|awl|spear|harpoon|trident|pike|arrow|thorn|spike|nail|pin|hook|knife|blade|dagger|sword|saw|scissors|shears|cactus|horn|tooth|claw|point)\b/.test(name) ? 'edge' : cls;
}
const MASS: Record<Touch, number> = { sharp: 0.9, hot: 1, wet: 1, cling: 0.45, hard: 2.4, glass: 0.8, tickle: 0.8, zap: 0.9, light: 0.6 };
export const massOf = (t: Touch): number => MASS[t];
