'use client';

import { useId, useMemo, useState } from 'react';
import { Glyph } from '../Glyph';
import { byDay, dayDate, dayKey, monthGrid, shares, type Share } from '@/lib/archive-days';
import { ARCHIVE_PAGE } from '@/lib/archive';
import type { Engine } from '@/lib/engine';
import type { Step } from '@/lib/engine';
import css from './History.module.css';

/* YOUR HISTORY (owner, 01/01/2027): the finds on a calendar, and a circle that shows on which days the most was done, drawn
   again every time the tab is opened (the page mounts it anew). */

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const long = (key: string) => dayDate(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const short = (key: string) => dayDate(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const finds = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'find' : 'finds'}`;

const R = 70, ROUND = 2 * Math.PI * R;
function Circle({ parts, chosen, onDay }: { parts: readonly Share[]; chosen: string; onDay: (day: string) => void }) {
  const mask = useId();
  // where each slice begins, as a part of the way round
  const from = parts.map((_, i) => parts.slice(0, i).reduce((n, p) => n + p.count, 0));
  const all = parts.reduce((n, p) => n + p.count, 0), best = parts[0];
  const name = (p: Share) => (p.day ? short(p.day) : 'Other days');
  return (
    <figure className={css.circle}>
      <figcaption>Your best days</figcaption>
      <div className={css.ring}>
        <svg viewBox="0 0 180 180" role="img" aria-label={parts.map(p => `${name(p)} ${p.percent}%`).join(', ')}>
          <mask id={mask}><circle className={css.sweep} cx="90" cy="90" r={R} fill="none" stroke="#fff" strokeWidth="34" strokeDasharray={ROUND} style={{ '--round': ROUND } as React.CSSProperties} transform="rotate(-90 90 90)" /></mask>
          <g mask={`url(#${mask})`} transform="rotate(-90 90 90)">
            {parts.map((p, i) => (
              <circle key={p.day || 'rest'} className={css.slice} data-rank={p.day ? i : 'rest'} data-on={p.day === chosen || undefined} cx="90" cy="90" r={R} fill="none" strokeWidth="24"
                strokeDasharray={`${Math.max(1, (p.count / all) * ROUND - (parts.length > 1 ? 2 : 0))} ${ROUND}`} strokeDashoffset={-(from[i] / all) * ROUND}
                onClick={p.day ? () => onDay(p.day) : undefined}><title>{`${name(p)}: ${finds(p.count)}, ${p.percent}%`}</title></circle>
            ))}
          </g>
        </svg>
        <p aria-hidden="true"><b className="num">{best.percent}%</b><span>{short(best.day)}</span></p>
      </div>
      <ul className={css.legend}>
        {parts.map((p, i) => (
          <li key={p.day || 'rest'}>
            <button type="button" disabled={!p.day} aria-pressed={p.day ? p.day === chosen : undefined} onClick={() => onDay(p.day)}>
              <i data-rank={p.day ? i : 'rest'} aria-hidden="true" /><span>{name(p)}</span><small className="num">{finds(p.count)}</small><b className="num">{p.percent}%</b>
            </button>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function History({ engine, steps, onOpen }: { engine: Engine; /** the newest first, one for each thing made */ steps: readonly Step[]; onOpen: (id: string) => void }) {
  const days = useMemo(() => byDay(steps, st => engine.foundAt(st.r) ?? undefined), [engine, steps]);
  const parts = useMemo(() => shares(days), [days]);
  const dated = useMemo(() => [...days.keys()].filter(Boolean).sort(), [days]);
  const newest = dated[dated.length - 1] ?? '';
  const [picked, setPicked] = useState<string | null>(null), [limit, setLimit] = useState(ARCHIVE_PAGE), [turned, setTurned] = useState<number | null>(null);
  const chosen = picked !== null && days.has(picked) ? picked : newest;
  const monthOf = (key: string) => { const d = key ? dayDate(key) : new Date(); return d.getFullYear() * 12 + d.getMonth(); };
  const month = turned ?? monthOf(chosen), year = Math.floor(month / 12), m = month % 12;
  const most = Math.max(1, ...dated.map(k => days.get(k)!.length));
  const choose = (key: string) => { setPicked(key); setTurned(key ? null : month); setLimit(ARCHIVE_PAGE); };
  const list = days.get(chosen) ?? [], undated = days.get('')?.length ?? 0;

  if (!steps.length) return <p className="arch-note mono">Nothing yet</p>;
  return (
    <div className={css.page}>
      <div className={css.top}>
        {dated.length > 0 && (
          <div className={css.calendar}>
            <header>
              <button type="button" aria-label="Earlier month" disabled={month <= monthOf(dated[0])} onClick={() => setTurned(month - 1)}>‹</button>
              <h3 aria-live="polite">{new Date(year, m, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h3>
              <button type="button" aria-label="Later month" disabled={month >= monthOf(newest)} onClick={() => setTurned(month + 1)}>›</button>
            </header>
            <table>
              <thead><tr>{WEEK.map(d => <th key={d} scope="col">{d}</th>)}</tr></thead>
              <tbody>
                {monthGrid(year, m).map((week, w) => (
                  <tr key={w}>
                    {week.map((d, i) => {
                      const key = d ? dayKey(new Date(year, m, d).getTime()) : '', n = key ? days.get(key)?.length ?? 0 : 0;
                      return (
                        <td key={i}>
                          {n > 0 ? (
                            <button type="button" aria-pressed={key === chosen} aria-label={`${long(key)}: ${finds(n)}`} data-much={Math.ceil((n / most) * 4)} onClick={() => choose(key)}>
                              <span>{d}</span><b className="num">{n > 999 ? '999+' : n}</b>
                            </button>
                          ) : d ? <span className={css.empty}>{d}</span> : null}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {parts.length > 0 && <Circle parts={parts} chosen={chosen} onDay={choose} />}
      </div>

      <div className={css.dayhead}>
        <h3>{chosen ? long(chosen) : 'No date'} <span className="num">{finds(list.length)}</span></h3>
        {undated > 0 && newest && <button type="button" className="chip" aria-pressed={!chosen} onClick={() => choose(chosen ? '' : newest)}>No date · {undated}</button>}
      </div>
      <ol className="history">
        {list.slice(0, limit).map(st => {
          const r = engine.get(st.r)!, a = engine.get(st.a)!, b = engine.get(st.b)!, t = engine.foundAt(st.r);
          return (
            <li key={st.r}>
              <button className="hist" onClick={() => onOpen(st.r)}>
                <Glyph node={r} />
                <span className="hist-n">{r.n}</span>
                <span className="hist-r mono">{a.n} + {b.n}</span>
                {t && <span className="hist-t mono">{new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>}
              </button>
            </li>
          );
        })}
        {list.length > limit && <li><button type="button" className="chip arch-more" onClick={() => setLimit(l => l + ARCHIVE_PAGE)}>Show {Math.min(ARCHIVE_PAGE, list.length - limit)} more</button></li>}
      </ol>
    </div>
  );
}
