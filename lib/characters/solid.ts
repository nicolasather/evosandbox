/* Keeps the crew solid against the pieces on the bench, and holds what they pick up.

   The clips and glides say where a creature wants to be. Once a frame this looks at where that is, at the pieces on screen,
   and nudges the creature (CSS `translate` on its outer box, which no animation uses) so that it goes round a piece or stands
   against it, never through it. A piece in its claws is moved with it, and goes round other pieces the same way.
   The piece the player is dragging is left out, so it can still be handed to a creature. */
import { benchCarry, benchFetch, type Grip } from '../craft/bus';
import { steer, type Circle, type Pt2 } from './avoid';

export type HoldPose = 'front' | 'up' | 'back';

/** clips in which a creature has the thing in its claws */
export const HOLD_CLIP = /^(object-(squat-pickup|one-hand-lift|two-hand-lift|carry-walk|overhead-lift|turn-over|catch|shake-test|polish)|item-(toss-up|hug|pull|drag|present)|prank-pocket-item)$/;
export const holdPose = (clips: readonly string[]): HoldPose => (clips.some(c => /overhead|toss|two-hand/.test(c)) ? 'up' : 'front');

const BODY_R = 0.38, BODY_Y = 0.55; // of the creature's box: how big its solid middle is, and how far down it sits
const SPEED = 0.65;                 // px per ms, when it is moved aside or catches up with where it wants to be (a quick scuttle, not a jump)
const RAISE_MS = 260, LOWER_MS = 300;

interface Held { grip: Grip; el: Element; pose: HoldPose; home: Pt2; pos: Pt2; t: number; lower?: { from: Pt2; t: number; done: () => void } }
interface Mem { pos: Pt2; want: Pt2; off: Pt2; air: boolean; /** just landed: the pieces under it are given a moment to roll away */ soft: number; bumped: number }

/** it walked into this piece (or came down on it), heading `dir`; true = it shoved the piece, so it need not go round */
export type Bump = (actor: HTMLElement, el: Element, dir: Pt2, landing: boolean) => boolean;

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: Pt2, b: Pt2, t: number): Pt2 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function pieces(): { el: Element; c: Circle }[] {
  const out: { el: Element; c: Circle }[] = [];
  for (const el of Array.from(document.getElementsByClassName('wb-body')) as HTMLElement[]) {
    const l = el.classList;
    if (l.contains('wb-part') || l.contains('wb-out') || l.contains('wb-held') || el.hasAttribute('data-carried')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4) continue;
    out.push({ el, c: { x: r.left + r.width / 2, y: r.top + r.height / 2, r: ((el.offsetWidth || r.width) / 2) * 0.92 } });
  }
  return out;
}

export class CrewBodies {
  private mem = new Map<HTMLElement, Mem>();
  private held = new Map<HTMLElement, Held>();
  private bump: Bump | null = null;
  /** what to do when one of them walks into a piece */
  onBump(fn: Bump | null) { this.bump = fn; }

  carrying(actor: HTMLElement): boolean { return this.held.has(actor); }

  /** Take the piece drawn by `el` into this creature's claws. False if it is not free. */
  pickUp(actor: HTMLElement, el: Element, pose: HoldPose): boolean {
    if (this.held.has(actor)) return false;
    const grip = benchCarry(el);
    return !!grip && this.attach(actor, grip, el, pose);
  }

  /** Bring the player's piece `itemId` out of the inventory at a screen point and into this creature's claws. */
  fetch(actor: HTMLElement, itemId: string, x: number, y: number, pose: HoldPose): boolean {
    if (this.held.has(actor)) return false;
    const grip = benchFetch(itemId, x, y);
    return !!grip && this.attach(actor, grip, grip.el ?? actor, pose);
  }

  private attach(actor: HTMLElement, grip: Grip, el: Element, pose: HoldPose): boolean {
    const home = grip.at();
    this.held.set(actor, { grip, el, pose, home, pos: home, t: 0 });
    actor.dataset.holding = '';
    return true;
  }

  /** Lower it back where it came from and let go. */
  putBack(actor: HTMLElement): Promise<void> {
    const h = this.held.get(actor);
    if (!h) return Promise.resolve();
    return new Promise(done => {
      h.lower = { from: h.pos, t: 0, done };
      // a hidden tab gets no frames: never leave the caller waiting
      window.setTimeout(() => { if (this.held.get(actor) === h) this.drop(actor); }, LOWER_MS * 4);
    });
  }

  /** Let go at once (interrupted). */
  drop(actor: HTMLElement) {
    const h = this.take(actor);
    h?.grip.drop();
    h?.lower?.done();
  }

  toss(actor: HTMLElement, vx: number, vy: number, spin: number) {
    const h = this.take(actor);
    h?.grip.toss(vx, vy, spin);
    h?.lower?.done();
  }

  private take(actor: HTMLElement): Held | undefined {
    const h = this.held.get(actor);
    if (h) { this.held.delete(actor); delete actor.dataset.holding; }
    return h;
  }

  stop() {
    for (const actor of [...this.held.keys()]) this.drop(actor);
    for (const actor of this.mem.keys()) this.shift(actor, 0, 0);
    this.mem.clear();
  }

  /** One frame. `actors` are the creatures on screen, `dt` the milliseconds since the last one. */
  frame(actors: readonly HTMLElement[], dt: number) {
    const all = pieces();
    if (!all.length && !this.held.size && ![...this.mem.values()].some(m => m.off.x || m.off.y)) { this.mem.clear(); return; }
    const view = { w: document.documentElement.clientWidth || window.innerWidth, h: document.documentElement.clientHeight || window.innerHeight };
    const max = SPEED * Math.min(64, dt);
    for (const actor of actors) {
      const rig = actor.querySelector<HTMLElement>('.crew-rig');
      const tucked = actor.hasAttribute('data-away') || !actor.hasAttribute('data-placed') || !!actor.closest('[data-tucked]');
      const box = rig?.getBoundingClientRect();
      if (!rig || !box || !box.width || tucked) { this.drop(actor); this.shift(actor, 0, 0); this.mem.delete(actor); continue; }
      const size = rig.offsetWidth || box.width, r = size * BODY_R;
      const mem = this.mem.get(actor);
      const want = { x: box.left + box.width / 2 - (mem?.off.x ?? 0), y: box.top + box.height / 2 + size * (BODY_Y - 0.5) - (mem?.off.y ?? 0) };
      const mine = this.held.get(actor);
      // in the air it goes over things, and on top of a piece it stands on it
      const air = actor.hasAttribute('data-air') || actor.hasAttribute('data-through');
      // a jump of the wanted spot (a resize, a first appearance) is not a journey
      const jumped = !mem || Math.hypot(want.x - mem.want.x, want.y - mem.want.y) > 240;
      let soft = Math.max(0, (mem?.soft ?? 0) - dt), bumped = Math.max(0, (mem?.bumped ?? 0) - dt);
      const near = all.filter(p => p.el !== mine?.el);
      if (mem && !air && !jumped) {
        const vx = want.x - mem.want.x, vy = want.y - mem.want.y, v = Math.hypot(vx, vy);
        for (const p of near) {
          const dx = p.c.x - mem.pos.x, dy = p.c.y - mem.pos.y, d = Math.hypot(dx, dy) || 1;
          if (mem.air && d < r + p.c.r) { this.bump?.(actor, p.el, { x: dx / d || 1, y: dy / d }, true); soft = 520; } // came down on it
          else if (!bumped && !soft && v > 0.35 && d < r + p.c.r + 7 && (dx * vx + dy * vy) / (d * v) > 0.45) {
            bumped = 1400;
            if (this.bump?.(actor, p.el, { x: vx / v, y: vy / v }, false)) soft = 420;
          }
        }
      }
      const solids = air || soft > 0 ? [] : near.map(p => p.c);
      let pos = steer(jumped ? want : mem.pos, want, r, solids, max, view);
      if (!jumped) {
        // never further in one frame than it could run: being moved aside is a step, not a jump
        const goal = pos, step = max + Math.hypot(want.x - mem.want.x, want.y - mem.want.y);
        const d = Math.hypot(goal.x - mem.pos.x, goal.y - mem.pos.y);
        if (d > step) pos = mix(mem.pos, goal, step / d);
      }
      const off = { x: pos.x - want.x, y: pos.y - want.y };
      if (Math.hypot(off.x, off.y) < 0.5) { off.x = 0; off.y = 0; }
      this.shift(actor, off.x, off.y);
      this.mem.set(actor, { pos, want, off, air, soft, bumped });
      if (mine) this.carry(actor, mine, pos, size, near.map(p => p.c), dt, view);
    }
  }

  private carry(actor: HTMLElement, h: Held, pos: Pt2, size: number, solids: Circle[], dt: number, view: { w: number; h: number }) {
    const dir = actor.querySelector('.crew-flip')?.getAttribute('data-facing') === 'left' ? -1 : 1;
    const r = size * BODY_R, g = h.grip.r;
    const hand = h.pose === 'back'
      ? { x: pos.x - dir * 2, y: pos.y - size * 0.24 - g * 0.62 } // sitting on the shell
      : h.pose === 'up'
      ? { x: pos.x, y: pos.y - r - g * 0.6 }
      : { x: pos.x + dir * (r + g * 0.6), y: pos.y - size * 0.16 };
    let target: Pt2;
    if (h.lower) {
      h.lower.t = Math.min(1, h.lower.t + dt / LOWER_MS);
      target = mix(h.lower.from, h.home, ease(h.lower.t));
    } else {
      h.t = Math.min(1, h.t + dt / RAISE_MS);
      target = mix(h.home, hand, ease(h.t));
    }
    // the piece in the claws goes round the other pieces too
    h.pos = steer(h.pos, target, g * 0.92, solids, SPEED * 4 * Math.min(64, dt), view);
    if (!h.grip.move(h.pos.x, h.pos.y)) { const gone = this.take(actor); gone?.lower?.done(); return; }
    if (h.lower && h.lower.t >= 1) this.drop(actor);
  }

  private shift(actor: HTMLElement, x: number, y: number) {
    if (x || y) {
      actor.style.transition = 'opacity .35s ease-out'; // the stylesheet eases `translate`, which would lag behind the piece
      actor.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    } else if (actor.style.translate) {
      actor.style.removeProperty('translate'); actor.style.removeProperty('transition');
    }
  }
}
