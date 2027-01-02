'use client';

import { useEffect, useRef, useState } from 'react';
import { Glyph } from './Glyph';
import type { Engine } from '@/lib/engine';
import { nextDoor } from '@/lib/unlocks/next';
import { STORY_SHOWN } from '@/lib/story/worlds';
import { storyBegun, StoryPages } from './story/StoryPages';

const num = (n: number) => n.toLocaleString('en-US');

/** How many things were first made on each of the last seven days, the oldest first. A save from before times were kept has none. */
function lastDays(engine: Engine) {
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return { key: d.getTime(), finds: 0, short: d.toLocaleDateString('en-US', { weekday: 'short' }), long: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) }; });
  const raw = new Set(engine.db.primitives);
  for (const id of engine.order) {
    const at = engine.whenFound(id);
    if (at === null || at < days[0].key || raw.has(id)) continue;
    let i = days.length - 1;
    while (i > 0 && at < days[i].key) i--;
    days[i].finds++;
  }
  return days;
}

/* ============================================================================
   JOURNAL — a small, personal recap: "the history of their civilisation", not
   a scoreboard against anyone else. Reads engine.journal() + stats(), which
   read only what the engine already keeps (plus two small counters it adds).
   Same in-page-dialog shape as ConfirmDialog, read-only.
   ========================================================================== */

export function JournalPanel({ open, engine, onClose }: { open: boolean; engine: Engine; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null), [tab, setTab] = useState<'story' | 'game'>('story');

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.preventDefault(); onClose(); } };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (opener && document.contains(opener)) opener.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  const tale = STORY_SHOWN && storyBegun();
  const j = engine.journal();
  const s = engine.stats();
  const made = engine.made, raw = engine.db.primitives.length;
  // new things of the catalogue; what else was made is a worked form (split, carved …) of something held
  const things = Math.max(0, s.core + s.hidden - raw), forms = Math.max(0, made - things), second = Math.max(0, s.routesFound - things);
  const days = lastDays(engine), most = Math.max(1, ...days.map(d => d.finds));
  const recent = engine.order.slice(-8).reverse().flatMap(id => (engine.db.primitives.includes(id) ? [] : engine.get(id) ?? []));
  const next = nextDoor(made);
  const figures: [string, number | string, string?][] = [
    ['Finds', made, forms ? `${num(things)} new things, ${num(forms)} worked forms` : undefined],
    ['Ways found', s.routesFound, second ? `${num(second)} of them a second way to something you had` : undefined],
    ['Eras reached', `${s.eras} of ${s.eraTotal}`],
    ['Tries that made nothing', engine.failed],
  ];

  return (
    <div
      id="journal"
      className="confirm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-t"
      onClick={ev => { if (ev.target === ev.currentTarget) onClose(); }}
    >
      <div className="confirm-box journal-box">
        <p className="mono confirm-k" id="journal-t">Journal</p>
        {tale && <div className="jr-tabs" role="tablist" aria-label="Journal">{([['story', 'The story'], ['game', 'Your game']] as const).map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className="chip" onClick={() => setTab(k)}>{n}</button>)}</div>}
        {tale && tab === 'story' ? <StoryPages onLeave={onClose} /> : <>
        <dl className="jr-figures">
          {figures.map(([k, v, note]) => <div key={k}><dt>{k}</dt><dd className="num">{typeof v === 'number' ? num(v) : v}</dd>{note && <small>{note}</small>}</div>)}
        </dl>
        {next && <div className="jr-next"><p><b className="num">{next.left}</b> more {next.left === 1 ? 'find' : 'finds'} until <b>{next.feature.label}</b> opens</p><i aria-hidden="true"><u style={{ width: `${Math.round(next.part * 100)}%` }} /></i></div>}
        <h3>Finds in the last 7 days</h3>
        <ol className="jr-days">
          {days.map(d => <li key={d.key} aria-label={`${d.long}: ${d.finds} ${d.finds === 1 ? 'find' : 'finds'}`}><b className="num">{d.finds || ''}</b><i><u style={{ height: `${(d.finds / most) * 100}%` }} /></i><span>{d.short}</span></li>)}
        </ol>
        {recent.length > 0 && <><h3>Latest finds</h3><ul className="jr-recent">{recent.map(n => <li key={n.id}><Glyph node={n} /><span>{n.n}</span></li>)}</ul></>}
        <div className="jr-row">
          <span className="jr-k mono">FIRST DISCOVERY</span>
          {j.first ? (
            <span className="jr-v"><Glyph node={j.first} />{j.first.n}</span>
          ) : <span className="jr-v mono" style={{ color: 'var(--bone-4)' }}>Not yet</span>}
        </div>
        <div className="jr-row">
          <span className="jr-k mono">DEEPEST REACHED</span>
          <span className="jr-v"><Glyph node={s.deepest} />{s.deepest.n}</span>
        </div>
        </>}
        <div className="confirm-row" style={{ marginTop: 18 }}>
          <button ref={closeRef} type="button" className="chip" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
