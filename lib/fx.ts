/* ============================================================================
   FX — small interaction effects, done with plain DOM so they never cause a
   React re-render: a ring-and-sparks burst wherever a control is pressed, a
   ghost of an inventory icon flying to the bench slot it lands in, and the
   immersive shell (auto-hiding top bar, full screen).
   Everything here respects prefers-reduced-motion.
   ========================================================================== */

const reduced = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Controls that answer a press with a burst. */
const PRESSABLE = 'button, a[href], [role="tab"], .item, .slot, .p3d';

/** Ring + sparks at a screen point. */
export function burst(x: number, y: number, strong = false) {
  if (reduced()) return;
  const host = document.createElement('div');
  host.className = 'fx-burst' + (strong ? ' strong' : '');
  host.style.transform = `translate(${x}px, ${y}px)`;
  const ring = document.createElement('i');
  ring.className = 'ring';
  host.appendChild(ring);
  const n = strong ? 12 : 7;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'sp';
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const d = (strong ? 34 : 20) + Math.random() * (strong ? 26 : 14);
    s.style.setProperty('--dx', `${(Math.cos(a) * d).toFixed(1)}px`);
    s.style.setProperty('--dy', `${(Math.sin(a) * d).toFixed(1)}px`);
    s.style.animationDelay = `${(Math.random() * 40).toFixed(0)}ms`;
    host.appendChild(s);
  }
  document.body.appendChild(host);
  window.setTimeout(() => host.remove(), 900);
}

/** Install the global press listener; returns an uninstaller. */
export function installPressFx(): () => void {
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const t = (e.target as Element | null)?.closest?.(PRESSABLE);
    if (!t || (t as HTMLButtonElement).disabled) return;
    // dragging the 3D plate is not a press
    if (t.classList.contains('p3d')) return;
    burst(e.clientX, e.clientY, t.classList.contains('item') || t.classList.contains('begin'));
  };
  document.addEventListener('pointerdown', onDown, { capture: true, passive: true });
  return () => document.removeEventListener('pointerdown', onDown, { capture: true });
}

/** Fly a copy of an inventory icon to the bench slot it is about to fill. */
export function flyToSlot(from: Element | null, which: 'a' | 'b') {
  if (!from || reduced()) return;
  const slot = document.querySelector<HTMLElement>(`.slot[data-which="${which}"]`);
  if (!slot) return;
  const a = from.getBoundingClientRect();
  const b = slot.getBoundingClientRect();
  if (!a.width || !b.width || b.bottom < 0 || b.top > window.innerHeight) return;

  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.classList.add('fx-ghost');
  ghost.removeAttribute('style');
  Object.assign(ghost.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`,
    width: `${a.width}px`, height: `${a.height}px`, margin: '0', zIndex: '190', pointerEvents: 'none',
  });
  document.body.appendChild(ghost);

  const size = b.width * 0.62;
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const s = size / a.width;
  const lift = Math.min(120, Math.abs(dx) * 0.25 + 40);
  const anim = ghost.animate([
    { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) scale(${(1 + s) / 2}) rotate(-12deg)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(0deg)`, opacity: 0 },
  ], { duration: 460, easing: 'cubic-bezier(.3,.7,.25,1)' });
  anim.onfinish = () => { ghost.remove(); slot.classList.add('landed'); window.setTimeout(() => slot.classList.remove('landed'), 520); };
  anim.oncancel = () => ghost.remove();
}

/* ── immersive shell ─────────────────────────────────────────────────── */

const DESKTOP = '(min-width: 901px) and (hover: hover) and (pointer: fine)';

/** On a desktop with a mouse, the top bar hides and slides down when the
 *  pointer reaches the top edge (or keyboard focus enters it). */
/** How long the pointer has to rest at the top edge before the bar comes down (owner, 25/12/2026; it was 2000, then 1000): passing by does not open it. A click there does, at once. */
export const TOP_DWELL_MS = 500;
/** How long it stays once the pointer has left it. */
export const TOP_LEAVE_MS = 140;
export function installImmersiveTop(): () => void {
  const root = document.documentElement;
  if (typeof window.matchMedia !== 'function') return () => {};
  const mq = window.matchMedia(DESKTOP);
  let hideTimer = 0, dwell = 0;
  const top = () => document.getElementById('top');
  let over = false;
  const show = () => { window.clearTimeout(hideTimer); hideTimer = 0; root.classList.add('top-show'); };
  const disarm = () => { window.clearTimeout(dwell); dwell = 0; root.classList.remove('top-arming'); };
  const arm = () => {
    if (dwell || root.classList.contains('top-show')) { if (!dwell) show(); return; }
    root.classList.add('top-arming');
    dwell = window.setTimeout(() => { disarm(); show(); }, TOP_DWELL_MS);
  };
  /* How the last thing in the bar was reached. A button that was only clicked keeps the focus: that must not hold the bar down once the mouse has left
     (owner, 31/12/2026). Whoever came with the keyboard, or is typing in the search box, keeps it. */
  let keys = false;
  /* an open list of settings holds it too, for its pointer is then below the bar */
  const held = (t: HTMLElement) => { if (t.querySelector('[data-holds-top]')) return true; const a = document.activeElement as HTMLElement | null; return !!a && t.contains(a) && (keys || a.matches('input,textarea,select')); };
  const hide = () => { window.clearTimeout(hideTimer); hideTimer = 0; root.classList.remove('top-show'); };
  const hideSoon = (ms = TOP_LEAVE_MS) => {
    if (hideTimer) return; // it is on its way out already: moving on must not put it off
    hideTimer = window.setTimeout(() => { hideTimer = 0; const t = top(); if (t && (held(t) || over)) return; hide(); }, ms);
  };
  const apply = () => {
    root.classList.toggle('immersive', mq.matches);
    if (!mq.matches) { disarm(); root.classList.remove('top-show'); }
  };
  const onMove = (e: PointerEvent) => {
    if (!mq.matches || e.pointerType !== 'mouse') return;
    const h = top()?.offsetHeight ?? 52;
    if (e.clientY <= 8) arm(); else if (dwell && e.clientY > 14) disarm();
    over = e.clientY <= h + 10; keys = false;
    if (over) { window.clearTimeout(hideTimer); hideTimer = 0; } else if (root.classList.contains('top-show')) hideSoon();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Tab') keys = true; };
  const onFocusIn = (e: FocusEvent) => { if (keys && top()?.contains(e.target as Node)) show(); };
  const onFocusOut = () => { if (!over) hideSoon(); };
  // out over the top edge of the window: the pointer is still up there
  const onLeave = (e: MouseEvent) => { if (!mq.matches) return; if (e.clientY <= 0) arm(); else { over = false; hideSoon(); } };
  const onDown = (e: PointerEvent) => { if (mq.matches && e.clientY <= 8 && !root.classList.contains('top-show')) { disarm(); show(); } };

  apply();
  mq.addEventListener?.('change', apply);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('keydown', onKey, true);
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  document.documentElement.addEventListener('mouseleave', onLeave);
  return () => {
    window.clearTimeout(hideTimer); disarm();
    window.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey, true);
    mq.removeEventListener?.('change', apply);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('focusout', onFocusOut);
    document.documentElement.removeEventListener('mouseleave', onLeave);
    root.classList.remove('immersive', 'top-show');
  };
}

export const isFullscreen = () => typeof document !== 'undefined' && !!document.fullscreenElement;

/** Enter browser full screen on a desktop. Must run inside a click. */
export function enterFullscreen(onlyDesktop = true) {
  if (onlyDesktop && !window.matchMedia?.(DESKTOP).matches) return;
  const el = document.documentElement;
  if (document.fullscreenElement || !el.requestFullscreen) return;
  el.requestFullscreen({ navigationUI: 'hide' }).catch(() => { /* refused: stay windowed */ });
}

export function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  else enterFullscreen(false);
}
