/* Secondary motion: damped springs (F = -k·x - c·v) on the parts nobody animates by hand — antennae, tail, tentacles, ring —
   plus a squash-and-stretch on the whole body. One requestAnimationFrame loop for every creature on screen, at the monitor's
   own rate, with a fixed 1/120 s step so 30, 60 and 144 Hz screens all move the same. Transforms only. */

export interface SpringState { x: number; v: number }
export const STEP = 1 / 120;
export const MAX_DT = 0.05;

/** Advance one damped spring by `dt` seconds under an external `force`. Pure. */
export function stepSpring(s: SpringState, k: number, c: number, force: number, dt: number): SpringState {
  let { x, v } = s;
  let left = Math.min(MAX_DT, Math.max(0, dt));
  while (left > 1e-6) {
    const h = Math.min(STEP, left);
    v += (-k * x - c * v + force) * h;
    x += v * h;
    left -= h;
  }
  return { x, v };
}

interface Kind { k: number; c: number; gx: number; gy: number; max: number; idle: number; hz: number }
/** gx/gy: how hard sideways / vertical acceleration (px/s²) kicks it; idle: resting sway in degrees at `hz` */
export const KINDS: Record<string, Kind> = {
  antenna: { k: 140, c: 6, gx: 0.34, gy: 0.14, max: 38, idle: 4, hz: 0.7 },
  coil: { k: 190, c: 5, gx: 0.4, gy: 0.2, max: 34, idle: 3, hz: 1.1 },
  tail: { k: 90, c: 7, gx: 0.28, gy: 0.12, max: 32, idle: 7, hz: 0.55 },
  tentacle: { k: 60, c: 5, gx: 0.3, gy: 0.05, max: 34, idle: 7, hz: 0.5 },
  crown: { k: 220, c: 11, gx: 0.12, gy: 0.05, max: 14, idle: 0, hz: 1 },
  ring: { k: 70, c: 6, gx: 0.1, gy: 0.08, max: 16, idle: 5, hz: 0.3 },
  tablet: { k: 50, c: 6, gx: 0.14, gy: 0.2, max: 18, idle: 5, hz: 0.4 },
  squash: { k: 260, c: 16, gx: 0, gy: 0.0011, max: 0.16, idle: 0, hz: 1 },
};

interface Body { x: number; y: number; vx: number; vy: number; springs: Map<Element, SpringState> }

/** Run the springs for every `.crew-rig` under `scope()`. Returns a stop function. */
export function startSprings(scope: () => readonly Element[], onFrame?: (dt: number) => void): () => void {
  if (typeof window === 'undefined' || !window.requestAnimationFrame) return () => {};
  const bodies = new WeakMap<Element, Body>();
  let raf = 0, last = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(MAX_DT, Math.max(0, (now - last) / 1000));
    last = now;
    if (!dt) return;
    onFrame?.(dt);
    const rigs = scope();
    // read every position first, then write: no layout thrashing
    const boxes = rigs.map(r => r.getBoundingClientRect());
    rigs.forEach((rig, i) => {
      const r = boxes[i];
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let b = bodies.get(rig);
      if (!b) { b = { x: cx, y: cy, vx: 0, vy: 0, springs: new Map() }; bodies.set(rig, b); }
      const vx = (cx - b.x) / dt, vy = (cy - b.y) / dt;
      const jumped = Math.abs(cx - b.x) > 140 || Math.abs(cy - b.y) > 140; // a resize or a reposition is not motion
      const ax = jumped ? 0 : Math.max(-4000, Math.min(4000, (vx - b.vx) / dt));
      const ay = jumped ? 0 : Math.max(-4000, Math.min(4000, (vy - b.vy) / dt));
      b.x = cx; b.y = cy; b.vx = jumped ? 0 : vx; b.vy = jumped ? 0 : vy;
      const mirror = rig.closest('[data-facing="left"]') ? -1 : 1;
      rig.querySelectorAll('[data-spring]').forEach(el => {
        const name = el.getAttribute('data-spring')!;
        const k = KINDS[name]; if (!k) return;
        const force = name === 'squash' ? -ay * k.gy * k.k * 0.06 : -(ax * mirror * k.gx - ay * k.gy);
        const s = stepSpring(b!.springs.get(el) ?? { x: 0, v: 0 }, k.k, k.c, force, dt);
        s.x = Math.max(-k.max, Math.min(k.max, s.x));
        b!.springs.set(el, s);
        const [px, py] = (el.getAttribute('data-pivot') ?? '50 50').split(' ').map(Number);
        if (name === 'squash') {
          const sy = 1 + s.x, sx = 1 / sy;
          el.setAttribute('transform', `translate(${px} ${py}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-px} ${-py})`);
          return;
        }
        const sway = k.idle * Math.sin((now / 1000) * k.hz * Math.PI * 2 + Number(el.getAttribute('data-phase') ?? 0) * 1.3);
        el.setAttribute('transform', `rotate(${(s.x + sway).toFixed(2)} ${px} ${py})`);
      });
    });
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
