'use client';

/* A long list is shown one batch at a time (owner, 01/01/2027): the next batch takes the place of the one before, so the page never holds more than one and
   never slows however far the player goes. Ranges are said, never how many there are in all. */

export function Pager({ start, size, length, onStart, className }: {
  /** the first entry shown, counted from 0 */ start: number; size: number; length: number; onStart: (start: number) => void; className: string;
}) {
  if (length <= size) return null;
  const end = Math.min(start + size, length), n = (v: number) => v.toLocaleString('en-US');
  return (
    <div className="pager mono" role="group" aria-label="More entries">
      <button type="button" className={className} disabled={start <= 0} onClick={() => onStart(Math.max(0, start - size))}><span className="pager-arrow" data-way="back">‹</span> Back</button>
      <span aria-live="polite">{n(start + 1)}–{n(end)}</span>
      <button type="button" className={className} disabled={end >= length} onClick={() => onStart(start + size)}>Next {n(Math.max(1, Math.min(size, length - end)))} <span className="pager-arrow" data-way="next">›</span></button>
    </div>
  );
}
