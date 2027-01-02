'use client';

import { useStoryFree } from '@/lib/story/free';
import { useSight } from '@/lib/story/live';
import { useId, useMemo, useState } from 'react';
import { Glyph } from '../Glyph';
import { byDay, calendarSpan, climb, dayDate, dayKey, monthGrid, monthOf, shares, type Climb, type Share } from '@/lib/archive-days';
import { ARCHIVE_PAGE } from '@/lib/archive';
import { Pager } from '../Pager';
import type { Engine } from '@/lib/engine';
import type { Step } from '@/lib/engine';
import css from './History.module.css';

/* YOUR HISTORY (owner, 01/01/2027): the finds on a calendar, a circle that shows on which days the most was done, and the climb of all of them over time,
   drawn again every time the tab is opened (the page mounts it anew). The day chosen is lit on all three. */

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const long = (key: string) => dayDate(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const short = (key: string) => dayDate(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const finds = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'find' : 'finds'}`;

const R = 70, ROUND = 2 * Math.PI * R;
function Circle({ parts, chosen, chosenCount, onDay }: { parts: readonly Share[]; chosen: string; chosenCount: number; onDay: (day: string) => void }) {
  const mask = useId();
  // where each slice begins, as a part of the way round
  const from = parts.map((_, i) => parts.slice(0, i).reduce((n, p) => n + p.count, 0));
  const all = parts.reduce((n, p) => n + p.count, 0), best = parts[0];
  const name = (p: Share) => (p.day ? short(p.day) : 'Other days');
  // the chosen day is said in the middle; one that is not among the best lights the slice that holds the others
  const own = chosen && chosenCount > 0 ? parts.find(p => p.day === chosen) : undefined, among = chosen && chosenCount > 0;
  const middle = among ? { percent: own?.percent ?? Math.round((chosenCount * 100) / all), day: chosen } : { percent: best.percent, day: best.day };
  const lit = (p: Share) => !!among && (own ? p.day === chosen : p.day === '');
  return (
    <figure className={css.circle}>
      <figcaption>Your best days</figcaption>
      <div className={css.ring} data-chosen={among || undefined}>
        <svg viewBox="-8 -8 196 196" role="img" aria-label={parts.map(p => `${name(p)} ${p.percent}%`).join(', ')}>
          <mask id={mask} maskUnits="userSpaceOnUse" x="-8" y="-8" width="196" height="196"><circle className={css.sweep} cx="90" cy="90" r={R} fill="none" stroke="#fff" strokeWidth="52" strokeDasharray={ROUND} style={{ '--round': ROUND } as React.CSSProperties} transform="rotate(-90 90 90)" /></mask>
          <g mask={`url(#${mask})`}><g transform="rotate(-90 90 90)">
            {parts.map((p, i) => (
              <circle key={p.day || 'rest'} className={css.slice} data-rank={p.day ? i : 'rest'} data-on={lit(p) || undefined} cx="90" cy="90" r={R} fill="none" strokeWidth="24"
                strokeDasharray={`${Math.max(1, (p.count / all) * ROUND - (parts.length > 1 ? 2 : 0))} ${ROUND}`} strokeDashoffset={-(from[i] / all) * ROUND}
                onClick={p.day ? () => onDay(p.day) : undefined}><title>{`${name(p)}: ${finds(p.count)}, ${p.percent}%`}</title></circle>
            ))}
          </g></g>
        </svg>
        <p aria-hidden="true"><b className="num">{middle.percent}%</b><span>{short(middle.day)}</span></p>
      </div>
      <ul className={css.legend}>
        {parts.map((p, i) => (
          <li key={p.day || 'rest'}>
            <button type="button" disabled={!p.day} aria-pressed={p.day ? p.day === chosen : undefined} data-on={lit(p) || undefined} onClick={() => onDay(p.day)}>
              <i data-rank={p.day ? i : 'rest'} aria-hidden="true" /><span>{name(p)}</span><small className="num">{finds(p.count)}</small><b className="num">{p.percent}%</b>
            </button>
          </li>
        ))}
      </ul>
    </figure>
  );
}

const W = 600, H = 260, PAD = 14;
/** Everything found, adding up: flat where nothing was made, a step up on each day of play. */
function ClimbChart({ steps, chosen, onDay }: { steps: readonly Climb[]; chosen: string; onDay: (day: string) => void }) {
  const top = steps[steps.length - 1].total, px = (x: number) => PAD + x * (W - 2 * PAD), py = (v: number) => H - PAD - (v / top) * (H - 2 * PAD - 8);
  let line = `M${px(steps[0].x)} ${py(0)}`, last = 0;
  for (const s of steps) { line += ` L${px(s.x)} ${py(last)} L${px(s.x)} ${py(s.total)}`; last = s.total; }
  line += ` L${px(1)} ${py(top)}`;
  const on = steps.find(s => s.day === chosen), best = steps.reduce((a, b) => (b.made > a.made ? b : a));
  return (
    <figure className={css.climb}>
      <figcaption>Your climb</figcaption>
      <p className={css.told}><b className="num">{finds(top)}</b> since {long(steps[0].day)}. Biggest leap: <b className="num">+{best.made.toLocaleString('en-US')}</b> on {short(best.day)}.</p>
      <div className={css.plot}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Finds added up over time, ${finds(top)}`} preserveAspectRatio="none">
          <path className={css.area} d={`${line} L${px(1)} ${py(0)} Z`} />
          <path className={css.line} d={line} vectorEffect="non-scaling-stroke" />
        </svg>
        {/* the days are placed over the picture, so that stretching it leaves them round */}
        {steps.map(s => (
          <button key={s.day} type="button" className={css.dot} data-on={s === on || undefined} style={{ left: `${(px(s.x) / W) * 100}%`, top: `${(py(s.total) / H) * 100}%` }}
            aria-label={`${long(s.day)}: ${finds(s.made)}, ${finds(s.total)} by then`} title={`${short(s.day)}: +${s.made}, ${s.total.toLocaleString('en-US')} in all`} onClick={() => onDay(s.day)} />
        ))}
        {on && <span className={css.flag} style={{ left: `${(px(on.x) / W) * 100}%`, top: `${(py(on.total) / H) * 100}%` }} data-side={on.x > 0.75 ? 'end' : on.x < 0.25 ? 'start' : undefined} aria-hidden="true">{short(on.day)} · +{on.made.toLocaleString('en-US')}</span>}
      </div>
      <p className={css.ends}><span>{short(steps[0].day)}</span><span>Today</span></p>
    </figure>
  );
}

export function History({ engine, steps, onOpen }: { engine: Engine; /** the newest first, one for each thing made */ steps: readonly Step[]; onOpen: (id: string) => void }) {
  const days = useMemo(() => byDay(steps, st => engine.foundAt(st.r) ?? undefined), [engine, steps]);
  const parts = useMemo(() => shares(days), [days]);
  const dated = useMemo(() => [...days.keys()].filter(Boolean).sort(), [days]);
  const [today] = useState(() => dayKey(Date.now()));
  useSight('calendar', true, () => document.querySelector('[data-tenth]')?.getBoundingClientRect());
  const [picked, setPicked] = useState<string | null>(null), [start, setStart] = useState(0), [turned, setTurned] = useState<number | null>(null);
  // the calendar opens on the real day, whatever day that has become
  const chosen = picked ?? today;
  const month = turned ?? monthOf(chosen || today), year = Math.floor(month / 12), m = month % 12;
  const [first, final] = calendarSpan(dated, today);
  const turn = (to: number) => setTurned(Math.min(final, Math.max(first, to)));
  const most = Math.max(1, ...dated.map(k => days.get(k)!.length));
  const choose = (key: string) => { setPicked(key); setTurned(key ? null : month); setStart(0); };
  const list = days.get(chosen) ?? [], undated = days.get('')?.length ?? 0;
  const rise = useMemo(() => climb(days, today), [days, today]);

  const free = useStoryFree();

  if (!steps.length && !free) return <p className="arch-note mono">Nothing yet</p>;
  return (
    <div className={css.page}>
      <div className={css.top}>
        <div className={css.calendar}>
          <header>
            <span>
              <button type="button" aria-label="A year earlier" disabled={month <= first} onClick={() => turn(month - 12)}>«</button>
              <button type="button" aria-label="Earlier month" disabled={month <= first} onClick={() => turn(month - 1)}>‹</button>
            </span>
            <h3 aria-live="polite">{new Date(year, m, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h3>
            <span>
              <button type="button" aria-label="Later month" disabled={month >= final} onClick={() => turn(month + 1)}>›</button>
              <button type="button" aria-label="A year later" disabled={month >= final} onClick={() => turn(month + 12)}>»</button>
            </span>
          </header>
          <table>
            <thead><tr>{WEEK.map(d => <th key={d} scope="col">{d}</th>)}</tr></thead>
            <tbody>
              {monthGrid(year, m).map((week, w) => (
                <tr key={w}>
                  {week.map((d, i) => {
                    const key = d ? dayKey(new Date(year, m, d).getTime()) : '', n = key ? days.get(key)?.length ?? 0 : 0, now = key === today;
                    return (
                      <td key={i}>
                        {n > 0 || now ? (
                          <button type="button" data-tenth={d === 10 || undefined} aria-pressed={key === chosen} aria-current={now ? 'date' : undefined} aria-label={`${long(key)}: ${finds(n)}`} data-much={n ? Math.ceil((n / most) * 4) : 0} onClick={() => choose(key)}>
                            <span>{d}</span>{n > 0 && <b className="num">{n > 999 ? '999+' : n}</b>}
                          </button>
                        ) : d ? <span className={css.empty}>{d}</span> : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {month !== monthOf(today) && <button type="button" className={css.back} onClick={() => { setPicked(null); setTurned(null); setStart(0); }}>Back to today</button>}
        </div>
        {parts.length > 0 && <Circle parts={parts} chosen={chosen} chosenCount={chosen ? list.length : 0} onDay={choose} />}
        {rise.length > 0 && <ClimbChart steps={rise} chosen={chosen} onDay={choose} />}
      </div>

      <div className={css.dayhead}>
        <h3>{chosen ? long(chosen) : 'No date'} <span className="num">{finds(list.length)}</span></h3>
        {undated > 0 && <button type="button" className="chip" aria-pressed={!chosen} onClick={() => choose(chosen ? '' : today)}>No date · {undated}</button>}
      </div>
      {!list.length && <p className="arch-note mono">{chosen === today ? 'Nothing made yet today' : 'Nothing made on this day'}</p>}
      <ol className="history">
        {list.slice(start, start + ARCHIVE_PAGE).map(st => {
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
      </ol>
      <Pager start={start} size={ARCHIVE_PAGE} length={list.length} onStart={setStart} className="chip arch-more" />
    </div>
  );
}
