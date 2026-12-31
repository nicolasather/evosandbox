'use client';
import { useEffect, useRef, useState } from 'react';
import css from './Fold.module.css';

/** One button in place of many: what lies behind it shows when it is asked for, and goes when one has chosen (unless `keep`). */
export function Fold({ label, up, keep, flow, children }: { label: string; /** it opens upwards */ up?: boolean; keep?: boolean; /** it makes room for itself, instead of lying over the rest */ flow?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; window.addEventListener('pointerdown', out, true); return () => window.removeEventListener('pointerdown', out, true); }, [open]);
  return <div ref={box} className={css.fold} data-up={up || undefined} data-flow={flow || undefined}><button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)}>{label}</button>{open && <div className={css.panel} onClick={e => { if (!keep && (e.target as HTMLElement).closest('button')) setOpen(false); }}>{children}</div>}</div>;
}
