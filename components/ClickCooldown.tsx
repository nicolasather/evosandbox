'use client';

import { useEffect } from 'react';

/* A SHORT REST BETWEEN TWO PRESSES OF THE SAME BUTTON (owner, 01/01/2027: a quarter of a second), so that hammering one does not pile up work.
   Per button, not for the whole page: two different buttons can be pressed as fast as the hand goes. The things on the bench and in the inventory are left out,
   because pressing one twice in a row is how a thing is combined with itself. */
export const COOLDOWN_MS = 250;
const KEPT_QUICK = '.item, .item-wrap, [data-fast]';

export function cooling(root: Document, now: () => number = () => performance.now()): () => void {
  const last = new WeakMap<Element, number>();
  const press = (e: Event) => {
    const b = (e.target as Element | null)?.closest?.('button, [role="button"], [role="tab"], [role="switch"]');
    if (!b || b.closest(KEPT_QUICK)) return;
    const t = now(), before = last.get(b);
    if (before !== undefined && t - before < COOLDOWN_MS) { e.preventDefault(); e.stopPropagation(); return; }
    last.set(b, t);
  };
  // on the document, on the way down: a press that is too soon never reaches the button
  root.addEventListener('click', press, true);
  return () => root.removeEventListener('click', press, true);
}

export function ClickCooldown() {
  useEffect(() => cooling(document), []);
  return null;
}
