/* The magician's box: everything the crew's visual tricks draw, in one place. Decoration only: it never takes the pointer, never
   changes the game, and `clear()` puts the screen back exactly as it was, whenever a trick is cut short. */

import { shiver } from './leap';
import { legPose } from './physics';

export interface Box { x: number; y: number; w: number; h: number }
export interface Stamp { el: HTMLElement; /** feet at (x, y); `lift` = how far off the ground they are (its shadow stays down there) */ at(x: number, y: number, rot?: number, sx?: number, sy?: number, lift?: number): void; /** put its legs at this place in their stride */ step(cycle: number, gait?: number): void; remove(): void }
const NS = 'http://www.w3.org/2000/svg';

/** Many small steps instead of a few big ones, so a shake is a swing and not a rattle. */
const frames = (ms: number, f: (t: number) => Keyframe): Keyframe[] => { const n = Math.max(12, Math.round(ms / 16)); return Array.from({ length: n + 1 }, (_, i) => (i === n ? f(1e3) : f((i / n) * (ms / 1000)))); };

export class Stagecraft {
  private made = new Set<Element>();
  private moving = new Set<Animation>();
  private hidden = new Map<Element, Animation>();
  constructor(private lane: HTMLElement, private rig: () => HTMLElement | null, private size: number) {}

  private add<T extends Element>(el: T, parent: Element = this.lane): T { parent.appendChild(el); this.made.add(el); return el; }
  private gone(el: Element) { el.remove(); this.made.delete(el); }
  private anim(el: Element, frames: Keyframe[], o: KeyframeAnimationOptions): Promise<void> {
    const a = el.animate?.(frames, o); if (!a) return Promise.resolve();
    this.moving.add(a);
    // one that keeps its last frame stays on the list, so that clearing up lets go of it
    return a.finished.then(() => undefined, () => undefined).then(() => { if (o.fill !== 'forwards' && o.fill !== 'both') this.moving.delete(a); });
  }
  clear() {
    for (const a of this.moving) a.cancel(); this.moving.clear();
    for (const e of this.made) e.remove(); this.made.clear();
  }

  /** a still copy of the creature as it looks this moment, its feet at the point given */
  copy(cls = ''): Stamp | null {
    const rig = this.rig(); if (!rig) return null;
    const flip = rig.closest('.crew-flip');
    const el = document.createElement('div'), S = this.size;
    el.className = `crew-copy ${cls}`; el.setAttribute('aria-hidden', 'true');
    el.style.width = el.style.height = `${S}px`;
    const pic = rig.cloneNode(true) as HTMLElement; pic.removeAttribute('data-joint');
    // a picture of the pose it is in this moment (curled up, claws out …). The ones that walk move by themselves instead.
    if (!cls.includes('walker')) { const from = rig.querySelectorAll<HTMLElement>('[data-joint]'), to = pic.querySelectorAll<HTMLElement>('[data-joint]'); from.forEach((e, i) => { if (!e.getAnimations || !e.getAnimations().length || !to[i]) return; const cs = getComputedStyle(e); to[i].style.transform = cs.transform; if (cs.opacity !== '1') to[i].style.opacity = cs.opacity; }); }
    // copies are pictures: nothing in them is looked up or animated
    const legs = Array.from(pic.querySelectorAll('[data-leg]')).map(e => ({ e, ph: Number(e.getAttribute('data-leg')), at: e.getAttribute('data-pivot') ?? '50 70' }));
    pic.querySelectorAll('[data-spring],[data-leg],[data-claw]').forEach(e => { e.removeAttribute('data-spring'); e.removeAttribute('data-leg'); e.removeAttribute('data-claw'); });
    const f = document.createElement('div'); f.style.cssText = 'width:100%;height:100%'; if (flip?.getAttribute('data-facing') === 'left') f.style.transform = 'scaleX(-1)';
    f.appendChild(pic); el.appendChild(f); this.add(el);
    return {
      el,
      at: (x, y, rot = 0, sx = 1, sy = sx, lift = 0) => {
        // drawn from the middle, but it stands on its feet: made smaller, it comes down to the ground, not up into the air
        const low = Math.abs(rot) < 30 ? S * 0.42 * (1 - sy) : 0; el.style.setProperty('--lift', `${(lift / Math.max(0.1, sy)).toFixed(1)}px`);
        el.style.transform = `translate3d(${(x - S / 2).toFixed(1)}px, ${(y - lift - S + low).toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      },
      step: (cycle, gait = 1) => { for (const l of legs) { const q = legPose(cycle, l.ph, gait); l.e.setAttribute('transform', `translate(0 ${q.y.toFixed(2)}) rotate(${q.r.toFixed(2)} ${l.at})`); } },
      remove: () => this.gone(el),
    };
  }

  /** an after-image left hanging where it just was */
  ghost(x: number, y: number, rot: number, ms = 420, o = 0.42, sx = 1, sy = sx) {
    const g = this.copy('crew-ghost'); if (!g) return;
    g.at(x, y, rot, sx, sy);
    void this.anim(g.el, [{ opacity: o }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }).then(() => g.remove());
  }

  /** a picture of a thing on the page, exactly over it, that can be carried off */
  twin(el: HTMLElement): HTMLElement {
    const r = el.getBoundingClientRect(), t = el.cloneNode(true) as HTMLElement; t.removeAttribute('id'); t.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); t.setAttribute('aria-hidden', 'true'); t.setAttribute('tabindex', '-1');
    t.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;transition:none;animation:none;z-index:0`; return this.add(t);
  }
  /** a full-screen sheet to draw lines and shapes on */
  sheet(cls = ''): SVGSVGElement {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', `crew-sheet ${cls}`); s.setAttribute('aria-hidden', 'true');
    return this.add(s);
  }
  draw(sheet: SVGSVGElement, tag: string, at: Record<string, string | number>): SVGElement {
    const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, String(at[k])); sheet.appendChild(e); return e;
  }
  async fade(el: Element, ms = 400) { await this.anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); this.gone(el); }
  div(cls: string, css = ''): HTMLElement { const e = document.createElement('div'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.style.cssText = css; return this.add(e); }

  /** a slit of light where it goes through the edge of the screen */
  slit(edge: 'left' | 'right' | 'top' | 'bottom', at: number) {
    const side = edge === 'left' || edge === 'right';
    const e = this.div(`crew-slit crew-slit-${edge}`, side ? `top:${at - 70}px;${edge}:0` : `left:${at - 70}px;top:${edge === 'top' ? '-4px' : 'calc(100vh - 5px)'}`);
    void this.anim(e, [{ opacity: 0, scale: side ? '1 .2' : '.2 1' }, { opacity: 1, scale: '1 1', offset: 0.25 }, { opacity: 0, scale: side ? '1 1.3' : '1.3 1' }], { duration: 480, easing: 'ease-out' }).then(() => this.gone(e));
  }
  /** a ring that runs outwards from a blow */
  ring(x: number, y: number, r = 90, flat = 0.32) {
    const e = this.div('crew-ring', `left:${x}px;top:${y}px`);
    void this.anim(e, [{ transform: `translate(-50%,-50%) scale(.05, ${0.05 * flat})`, opacity: 0.9 }, { transform: `translate(-50%,-50%) scale(${r / 50}, ${(r / 50) * flat})`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }).then(() => this.gone(e));
  }
  /** little bits flying from a point */
  bits(x: number, y: number, n: number, kind: 'dust' | 'star' | 'paper' = 'dust') {
    for (let i = 0; i < n; i++) {
      const e = this.div(`crew-bit crew-bit-${kind}`, `--h:${Math.floor(Math.random() * 4)}`), a = Math.random() * Math.PI * 2, v = 40 + Math.random() * (kind === 'paper' ? 190 : 90);
      const dx = Math.cos(a) * v, up = -Math.abs(Math.sin(a)) * v - 20;
      void this.anim(e, [{ transform: `translate(${x}px,${y}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${x + dx * 0.7}px,${y + up}px) rotate(${200 * Math.sign(dx)}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${x + dx}px,${y + 70}px) rotate(${520 * Math.sign(dx)}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 600, easing: 'ease-out', fill: 'forwards' }).then(() => this.gone(e));
    }
  }

  /** a clod of earth: up, over and down on the ground, where it breaks */
  clod(x: number, y: number, dir: 1 | -1, floor: number) {
    for (let i = 0; i < 2; i++) {
      const e = this.div('crew-clod', `--w:${(4 + Math.random() * 5).toFixed(1)}px`), vx = dir * (40 + Math.random() * 110), vy = 130 + Math.random() * 170, G = 900, fall = Math.max(0, floor - y), T = (vy + Math.sqrt(vy * vy + 2 * G * fall)) / G, n = 12;
      const at = (t: number) => `translate(${(x + vx * t).toFixed(1)}px,${(y - vy * t + (G * t * t) / 2).toFixed(1)}px) rotate(${(t * vx * 4).toFixed(0)}deg)`;
      void this.anim(e, [...Array.from({ length: n + 1 }, (_, k) => ({ transform: at((k / n) * T), opacity: 1, offset: (k / n) * 0.72 })), { transform: at(T), opacity: 0 }], { duration: (T / 0.72) * 1000, fill: 'forwards' }).then(() => this.gone(e));
    }
  }

  /** Push something on the page and let it swing back. Ends exactly where it began: only an animation, no style is written. */
  wobble(el: Element, how: 'side' | 'press' | 'flip' | 'topple' | 'bump', dir: 1 | -1 = 1, delay = 0): void {
    if (how === 'flip') { void this.anim(el, frames(820, t => { const k = Math.min(1, t / 0.82), u = k * k * (3 - 2 * k); return { transform: `perspective(700px) rotateY(${(dir * 360 * u).toFixed(1)}deg)` }; }), { duration: 820, delay }); return; }
    if (how === 'topple') {
      // knocked over, a moment lying there, and back up with a wobble
      void this.anim(el, frames(1700, t => { const down = 1 - Math.exp(-t * 9) * Math.cos(t * 16), up = t < 0.95 ? 0 : 1 - Math.exp(-(t - 0.95) * 7) * Math.cos((t - 0.95) * 13), k = t > 5 ? 0 : down * (1 - up); return { rotate: `${(dir * 15 * k).toFixed(2)}deg`, translate: `${(dir * 7 * k).toFixed(2)}px ${(5 * k).toFixed(2)}px` }; }), { duration: 1700, delay }); return;
    }
    const ms = how === 'side' ? 760 : 620;
    void this.anim(el, frames(ms, t => { const k = shiver(t, how === 'side' ? 4.4 : 3.6, 5.5); return how === 'side' ? { translate: `${(dir * 15 * k).toFixed(2)}px 0`, rotate: `${(dir * 2.4 * k).toFixed(2)}deg` } : how === 'press' ? { translate: `0 ${(9 * k).toFixed(2)}px` } : { translate: `0 ${(-15 * k).toFixed(2)}px`, scale: (1 + 0.05 * k).toFixed(4) }; }), { duration: ms, delay });
  }
  /** Move the whole picture under the crew. It is drawn a hair larger while it moves, so no edge ever shows. */
  private sway(ms: number, f: (t: number) => { x?: number; y?: number; r?: number }, room: number) {
    const v = document.getElementById('views'); if (!v) return;
    const s = room / Math.max(300, Math.min(v.clientWidth || 800, v.clientHeight || 600));
    void this.anim(v, frames(ms, t => { const q = f(t), k = t > 5 ? 0 : Math.min(1, t * 9) * Math.min(1, Math.max(0, (ms / 1000 - t) * 5)); return { translate: `${(q.x ?? 0).toFixed(2)}px ${(q.y ?? 0).toFixed(2)}px`, rotate: `${(q.r ?? 0).toFixed(3)}deg`, scale: (1 + s * k).toFixed(5) }; }), { duration: ms, easing: 'linear' });
  }
  /** the whole picture under the crew leans for a moment, and rocks back level */
  lean(deg: number, ms = 1700) { this.sway(ms, t => (t > 5 ? {} : { r: deg * Math.sin(t * 4.4) * Math.exp(-t * 2.3) * Math.min(1, t * 9) * 1.7 }), Math.abs(deg) * 22); }
  /** a heavy landing: one soft drop and a swing or two that die away */
  quake(px: number, ms = 640) { const a = Math.min(7, px * 0.62); this.sway(ms, t => (t > 5 ? {} : { y: a * shiver(t, 4.6, 6), x: a * 0.28 * shiver(t, 3.1, 6) }), a * 2.4); }

  /** The letters of a heading, loose: copies that can be thrown about while the real words wait, unseen, underneath. */
  letters(head: HTMLElement): { el: HTMLElement; box: Box }[] {
    const text = Array.from(head.childNodes).find(n => n.nodeType === 3 && n.textContent!.trim()); if (!text) return [];
    const cs = getComputedStyle(head), out: { el: HTMLElement; box: Box }[] = [], s = text.textContent!, range = document.createRange();
    for (let i = 0; i < Math.min(s.length, 40); i++) {
      if (!s[i].trim()) continue;
      range.setStart(text, i); range.setEnd(text, i + 1);
      const r = range.getBoundingClientRect(); if (!r.width) continue;
      const e = this.div('crew-letter', `left:${r.left}px;top:${r.top}px;font:${cs.font};letter-spacing:0;color:${cs.color};line-height:${r.height}px`);
      e.textContent = cs.textTransform === 'uppercase' ? s[i].toUpperCase() : s[i];
      out.push({ el: e, box: { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } });
    }
    return out;
  }
  /** keep a thing on the page out of sight for a while */
  hide(el: Element, ms: number) { const a = el.animate?.([{ opacity: 0 }, { opacity: 0 }], { duration: ms }); if (a) { this.hidden.set(el, a); this.moving.add(a); void a.finished.then(() => undefined, () => undefined); } }
  show(el: Element) { const a = this.hidden.get(el); if (a) { a.cancel(); this.moving.delete(a); this.hidden.delete(el); } }
  /** let go of a thing on the page that was moved: it is exactly where it was */
  settle(el: Element) { for (const a of this.moving) if ((a.effect as KeyframeEffect | null)?.target === el) { a.cancel(); this.moving.delete(a); } }
  fly(el: Element, frames: Keyframe[], ms: number, delay = 0, easing = 'ease-out') { return this.anim(el, frames, { duration: ms, delay, easing, fill: 'both' }); }
  drop(el: Element) { this.gone(el); }
}

/** the parts of the page you can see that match, as boxes */
/** `partly`: its top edge is enough (a row of cards cut off by the bottom of the screen can still be stood on) */
export function seen(selector: string, W: number, H: number, limit = 40, partly = false): { el: HTMLElement; box: Box }[] {
  const out: { el: HTMLElement; box: Box }[] = [];
  for (const el of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
    if (el.closest('.crew-lane,.crew-chip,.crew-panel,.crew-ask,[aria-modal="true"]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.left < 0 || r.top < 0 || r.right > W || (partly ? r.top > H - 80 : r.bottom > H)) continue;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    out.push({ el, box: { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } });
    if (out.length >= limit) break;
  }
  return out;
}
