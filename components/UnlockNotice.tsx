'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
import type { Feature } from '@/lib/unlocks/registry';

/* ============================================================================
   UNLOCK NOTICE — the moment a new part of the game opens. One at a time.

   It hangs from the very tab or button it is about, with a small pointer, so
   there is nothing to look for; the title bar stays down for as long as it is
   up. A feature that has no button (visitors, questions) is told at the bottom
   of the screen instead. It takes no focus and leaves by itself.
   ========================================================================== */

/** owner, 24/12/2026: three seconds, and a right click sends it away sooner */
const SHOWN_MS = 3000;

/** The control this feature is about, if it is on screen. */
function controlOf(f: Feature): HTMLElement | null {
  const seen = (e: Element | null | undefined): e is HTMLElement => { const r = e?.getBoundingClientRect(); return !!r && r.width > 8 && r.height > 8; };
  const tile = document.getElementById(`${f.id}-open`);
  if (seen(tile)) return tile;
  return Array.from(document.querySelectorAll<HTMLElement>('#tabs .tab, #mtabs button, .world-chip')).find(e => seen(e) && (e.getAttribute('aria-label') ?? e.textContent ?? '').toLowerCase().includes(f.label.toLowerCase())) ?? null;
}

export function UnlockNotice({ feature, onDone, hidden }: { feature: Feature | null; onDone: () => void; hidden: boolean }) {
  const id = feature?.id ?? null;
  const up = !!id && !hidden;
  /** where the control is: the card hangs under it (or stands on it, for a bar at the bottom) */
  const [at, setAt] = useState<{ id: string; x: number; y: number; below: boolean } | null>(null);

  useEffect(() => {
    if (!up) return undefined;
    const t = window.setTimeout(onDone, SHOWN_MS);
    return () => window.clearTimeout(t);
  }, [id, up, onDone]);

  // the title bar is down while the card points at something in it
  const inBar = !!feature && /top bar/.test(feature.where);
  useEffect(() => {
    if (!up || !inBar) return undefined;
    const c = document.documentElement.classList;
    c.add('top-pin');
    return () => { c.remove('top-pin'); };
  }, [up, inBar]);

  useLayoutEffect(() => {
    if (!up || !feature) return undefined;
    // the bar slides down first: measure while it does, and once more when it has settled
    const measure = () => {
      const r = controlOf(feature)?.getBoundingClientRect();
      if (!r || r.bottom < 4) return;
      const x = Math.max(120, Math.min(window.innerWidth - 120, r.left + r.width / 2)), below = r.top < window.innerHeight / 2;
      setAt(p => (p && p.id === feature.id && Math.abs(p.x - x) < 1 && Math.abs(p.y - (below ? r.bottom : r.top)) < 1 ? p : { id: feature.id, x, y: below ? r.bottom : r.top, below }));
    };
    const ts = [60, 380, 700].map(ms => window.setTimeout(measure, ms));
    window.addEventListener('resize', measure);
    return () => { ts.forEach(t => window.clearTimeout(t)); window.removeEventListener('resize', measure); };
  }, [up, feature]);

  if (!feature || hidden) return null;
  const pos = at?.id === feature.id ? at : null;
  return (
    <div className="un" role="status" aria-live="polite" key={feature.id} data-at={pos ? (pos.below ? 'below' : 'above') : undefined}
      style={pos ? { left: pos.x, ...(pos.below ? { top: pos.y + 14 } : { bottom: window.innerHeight - pos.y + 14 }) } : undefined}>
      <button type="button" className="un-card" onClick={onDone} onContextMenu={e => { e.preventDefault(); onDone(); }} aria-label={`${feature.label} unlocked. Dismiss.`}>
        <span className="un-kick" aria-hidden="true">New</span>
        <span className="un-name" aria-hidden="true">{feature.label}</span>
        <span className="un-line">{feature.line}</span>
        <i className="un-bar" aria-hidden="true" style={{ animationDuration: `${SHOWN_MS}ms` }} />
      </button>
    </div>
  );
}
