'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Glyph } from '@/components/Glyph';
import { Look } from '@/components/life/Look';
import { play, unlockAudio } from '@/lib/craft/audio';
import type { Engine } from '@/lib/engine';
import { bringAll, type Tongue } from '@/lib/language/all';
import { itemOf } from '@/lib/recipe-index';
import { barAt, biggerQuestion, BONES, bonesQuestion, distance, famousQuestion, helloQuestion, jokeQuestion, reverseQuestion, sudokuQuestion, whenQuestion, yearAt, yearText, type Opt, type Question, type StreakId } from '@/lib/story/games/questions';
import { LAND_URL } from '@/lib/world/land';
import { GameFrame } from './GameFrame';
import s from './games.module.css';

/* THE EIGHT GAMES WITHOUT A CLOCK. One question after another until the first wrong answer. What is right lights up, then the next one slides
   in. On the screen: the name, how many in a row, the best so far. */
const RIGHT = 700, WRONG = 1600;
type Mark = { ok: boolean; pick: number | string } | null;

/** the bones of a creature, white on black, from the side */
export function Skeleton({ id, hammer, shell }: { id?: string; hammer?: boolean; /** six sides: nobody knows it */ shell?: boolean }) {
  const b = id ? BONES[id] : null;
  const box = useMemo(() => { if (!b) return '-240 -200 480 400'; const P = [...b.m, ...(b.c ?? []), ...(b.l ?? []).flat(), ...(b.w ?? []).flat(), ...(b.t ?? []), b.h, b.n].filter(p => p?.length >= 2), x = P.map(p => p[0]), y = P.map(p => -p[1]), a = Math.min(...x) - 50, t = Math.min(...y) - 50; return `${a} ${t} ${Math.max(...x) + 50 - a} ${Math.max(...y) + 50 - t}`; }, [b]);
  const line = (p: number[][], w: number, k: string) => <path key={k} d={`M${p.map(q => `${q[0]} ${-q[1]}`).join('L')}`} strokeWidth={w} />;
  if (!b) return <svg className={s.bones} viewBox={box} role="img" aria-label="Bones that belong to nobody here"><path d="M0-150L150-76V60L0 130-150 60V-76z" strokeWidth="13" />{shell && <path d="M0-150V130M-150-76L150 60M150-76L-150 60" strokeWidth="5" opacity=".55" />}<g strokeWidth="11"><path d="M-150 20l-50 60 20 80M-110 80l-30 80M150 20l50 60-20 80M110 80l30 80M-130-60l-70-60 10-50M130-60l70-60-10-50" /><path d="M-190-170l-30-14M-190-170l8-32M190-170l30-14M190-170l-8-32" /></g>{hammer && <g strokeWidth="12"><path d="M222-196L286-60M196-180l60-32" /><path d="M200-204l46-24 12 24-46 24z" fill="#f2efe6" /></g>}</svg>;
  const spine = [...(b.t ?? []).slice().reverse(), ...b.m, ...(b.c ?? [])];
  return <svg className={s.bones} viewBox={box} role="img" aria-label="Bones">{line([...spine, b.n.length ? b.h : b.h], 9, 'spine')}
    {b.m.slice(0, -1).flatMap((p, i) => Array.from({ length: 5 }, (_, j) => { const q = b.m[i + 1], k = (j + 0.5) / 5, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k, r = (b.r[i] + ((b.r[i + 1] ?? b.r[i]) - b.r[i]) * k) * 0.92; return b.f === 'fish' ? <path key={`${i}${j}`} d={`M${x} ${-(y + r)}L${x} ${-(y - r)}`} strokeWidth="3.5" /> : <path key={`${i}${j}`} d={`M${x} ${-y - r * 0.55}q${r * 0.42} ${r * 0.9} ${-r * 0.1} ${r * 1.5}`} strokeWidth="4.5" />; }))}
    {(b.l ?? []).map((p, i) => <g key={`l${i}`}>{line(p, 10, 'l')}{p.map((q, j) => <circle key={j} cx={q[0]} cy={-q[1]} r="8" />)}</g>)}{(b.w ?? []).map((p, i) => <g key={`w${i}`}>{line(p, 7, 'w')}{p.map((q, j) => <circle key={j} cx={q[0]} cy={-q[1]} r="6" />)}</g>)}
    <circle cx={b.h[0]} cy={-b.h[1]} r={b.k} className={s.skull} /><path className={s.skull} d={`M${b.h[0]} ${-b.h[1] - b.k * 0.8}L${b.n[0]} ${-b.n[1] - b.k * 0.18}L${b.n[0]} ${-b.n[1] + b.k * 0.25}L${b.h[0]} ${-b.h[1] + b.k * 0.85}z`} /><circle cx={b.h[0] + (b.n[0] - b.h[0]) * 0.12} cy={-b.h[1] - b.k * 0.2} r={b.k * 0.28} fill="#0b0a09" stroke="none" /></svg>;
}

function Card({ o, engine, i, mark, right, big, onPick }: { o: Opt; engine: Engine; i: number; mark: Mark; right: number; big?: boolean; onPick: (i: number) => void }) {
  const node = o.item ? itemOf(engine.db, o.item) : undefined, was = !mark ? undefined : i === right ? 'right' : mark.pick === i ? 'wrong' : 'other';
  return <button type="button" className={s.opt} data-big={big || undefined} data-was={was} disabled={!!mark} data-first={i === 0 ? '' : undefined} onClick={() => onPick(i)}>
    {o.beast ? <Look id={o.beast} size={148} /> : node ? <i className={s.pic}><Glyph node={node} /></i> : null}<b>{o.n}</b>{o.sub && <span>{o.sub}</span>}{o.told && <span className={s.told} data-on={mark ? '' : undefined}>{o.told}</span>}</button>;
}

const YEARS = [-1_000_000, -100_000, -10_000, -3000, 1, 1000, 1700, 1900, 2000];
function When({ q, engine, mark, onAnswer }: { q: Extract<Question, { k: 'when' }>; engine: Engine; mark: Mark; onAnswer: (ok: boolean, at: number) => void }) {
  const [x, setX] = useState(0.5), node = itemOf(engine.db, q.item), at = barAt(q.year), bar = useRef<HTMLDivElement>(null);
  const where = (e: React.PointerEvent | React.MouseEvent) => { const r = bar.current!.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }, say = (v: number) => onAnswer(Math.abs(v - at) <= q.slack, v);
  return <div className={s.when}><div className={s.thing}><i className={s.pic} data-big="">{node && <Glyph node={node} />}</i><b>{q.n}</b></div>
    <div ref={bar} className={s.bar} role="slider" tabIndex={0} data-first="" aria-label="When" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(x * 100)} aria-valuetext={yearText(Math.round(yearAt(x)))} onPointerMove={e => !mark && setX(where(e))} onClick={e => { if (!mark) { const v = where(e); setX(v); say(v); } }}
      onKeyDown={e => { if (mark) return; const d = { ArrowLeft: -0.01, ArrowRight: 0.01, PageDown: -0.08, PageUp: 0.08 }[e.key]; if (d) { setX(v => Math.max(0, Math.min(1, v + d))); e.preventDefault(); } else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); say(x); } }}>
      {YEARS.map(y => <span key={y} style={{ left: `${barAt(y) * 100}%` }}>{y === -1_000_000 ? '1 million BCE' : yearText(y)}</span>)}
      <i className={s.reach} style={{ left: `${(x - q.slack) * 100}%`, width: `${q.slack * 200}%` }} data-was={mark ? (mark.ok ? 'right' : 'wrong') : undefined} />{mark && <em style={{ left: `${at * 100}%` }}><b>{yearText(q.year)}</b></em>}</div></div>;
}

function Order({ q, engine, mark, onAnswer }: { q: Extract<Question, { k: 'order' }>; engine: Engine; mark: Mark; onAnswer: (ok: boolean, at: number) => void }) {
  const [put, setPut] = useState<string[]>([]), sorted = useMemo(() => [...q.items].sort((a, b) => a.year - b.year), [q]);
  const press = (id: string) => { if (mark) return; if (put.includes(id)) { setPut(p => p.filter(x => x !== id)); return; } play('click', { vol: 0.5 }); const all = [...put, id]; setPut(all); if (all.length === q.items.length) onAnswer(all.every((x, i) => x === sorted[i].id), 0); };
  return <div className={s.order}><div>{(mark ? sorted : q.items).map((o, i) => { const n = put.indexOf(o.id), node = itemOf(engine.db, o.id); return <button key={o.id} type="button" className={s.opt} data-first={i === 0 ? '' : undefined} data-was={mark ? (sorted[i].id === put[i] ? 'right' : 'wrong') : n >= 0 ? 'put' : undefined} disabled={!!mark} onClick={() => press(o.id)}>{node && <i className={s.pic}><Glyph node={node} /></i>}<b>{o.n}</b><span className={s.told} data-on={mark ? '' : undefined}>{o.told}</span>{n >= 0 && !mark && <em>{n + 1}</em>}</button>; })}</div><p className={s.way} aria-hidden="true"><span>first</span><i /><span>last</span></p></div>;
}

/** the land of the whole Earth, flat, painted once from the same file as the other maps */
let land: Promise<string | null> | null = null;
const paintLand = () => (land ??= new Promise(done => { const i = new Image(); i.onerror = () => { land = null; done(null); }; i.onload = () => { const c = document.createElement('canvas'); c.width = 1440; c.height = 720; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(i, 0, 0, 1440, 720); const d = g.getImageData(0, 0, 1440, 720), p = d.data; for (let k = 0; k < p.length; k += 4) { const v = Math.max(0, Math.min(1, (p[k] - 126) / 4)), e = Math.max(0, 1 - Math.abs(p[k] - 128) / 7) * 0.35; p[k] = 22 + v * 74 + e * 90; p[k + 1] = 26 + v * 58 + e * 70; p[k + 2] = 34 + v * 24 + e * 40; p[k + 3] = 255; } g.putImageData(d, 0, 0); done(c.toDataURL('image/jpeg', 0.86)); }; i.src = LAND_URL; }));
const TOP = 84, LOW = -58, TALL = TOP - LOW;
export function WorldMap({ onPick, children, label }: { onPick: (lat: number, lon: number) => void; children?: React.ReactNode; label: string }) {
  const [pic, setPic] = useState<string | null>(null), [at, setAt] = useState<[number, number]>([20, 10]), box = useRef<HTMLDivElement>(null); useEffect(() => { let live = true; void paintLand().then(p => { if (live) setPic(p); }); return () => { live = false; }; }, []);
  const where = (e: React.MouseEvent): [number, number] => { const r = box.current!.getBoundingClientRect(); return [TOP - ((e.clientY - r.top) / r.height) * TALL, ((e.clientX - r.left) / r.width) * 360 - 180]; };
  const key = (e: React.KeyboardEvent) => { const d = { ArrowLeft: [0, -3], ArrowRight: [0, 3], ArrowUp: [3, 0], ArrowDown: [-3, 0] }[e.key]; if (d) { e.preventDefault(); setAt(a => [Math.max(LOW, Math.min(TOP, a[0] + d[0])), ((a[1] + d[1] + 540) % 360) - 180]); } else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); onPick(...at); } };
  return <div ref={box} className={s.map} role="application" aria-label={`${label}. Arrow keys move the cross, Enter chooses.`} tabIndex={0} data-first="" style={pic ? { backgroundImage: `url(${pic})`, backgroundSize: `100% ${(180 / TALL) * 100}%`, backgroundPosition: `0 ${((90 - TOP) / (180 - TALL)) * 100}%` } : undefined} onClick={e => { const p = where(e); setAt(p); onPick(...p); }} onKeyDown={key}><i className={s.cross} style={onMap(at)} />{children}</div>;
}
export const onMap = (p: readonly [number, number]) => ({ left: `${((p[1] + 180) / 360) * 100}%`, top: `${((TOP - p[0]) / TALL) * 100}%` });

const voiceFor = (lang: string): SpeechSynthesisVoice | undefined => { try { return window.speechSynthesis?.getVoices().find(v => lang && v.lang.replace('_', '-').toLowerCase().startsWith(lang.toLowerCase().split('-')[0])); } catch { return undefined; } };
function Hello({ q, mark, onAnswer }: { q: Extract<Question, { k: 'map' }>; mark: Mark; onAnswer: (ok: boolean, at: string) => void }) {
  const voice = voiceFor(q.voice), px = (q.km / 40_075) * 200;
  return <div className={s.hello}><p><b>{q.hello}</b>{q.say && q.say !== q.hello && <span>{q.say}</span>}{voice && <button type="button" className={s.leave} onClick={() => { const u = new SpeechSynthesisUtterance(q.hello); u.voice = voice; u.lang = voice.lang; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); }}>Listen</button>}</p>
    <WorldMap label="The Earth" onPick={(a, b) => { if (!mark) onAnswer(distance([a, b], q.at) <= q.km, `${a},${b}`); }}>{mark && <><i className={s.spot} style={{ ...onMap(q.at), width: `${px}%` }} /><em className={s.place} style={onMap(q.at)} data-low={q.at[0] > 50 || undefined}>{q.n}</em></>}</WorldMap></div>;
}

export function StreakGame({ id, name, best, engine, onRight, onOver, onClose }: { id: StreakId; name: string; best: number; engine: Engine; /** so many in a row now */ onRight: (n: number) => void; onOver: (n: number) => void; onClose: () => void }) {
  const [tongues, setTongues] = useState<readonly Tongue[] | null>(null), [lost, setLost] = useState(false), used = useRef(new Set<string>());
  const draw = useCallback((n: number): Question | null => {
    const r = Math.random, u = used.current;
    switch (id) { case 'joke': return jokeQuestion(n, r, u); case 'reverse': return reverseQuestion(n, r, u, engine); case 'famous': return famousQuestion(n, r, u); case 'when': return whenQuestion(n, r, u, engine); case 'sudoku': return sudokuQuestion(n, r, u, engine); case 'bigger': return biggerQuestion(n, r, u); case 'bones': return bonesQuestion(n, r, u); case 'hello': return tongues ? helloQuestion(n, r, u, tongues) : null; }
  }, [engine, id, tongues]);
  const [n, setN] = useState(0), [q, setQ] = useState<Question | null>(null), [mark, setMark] = useState<Mark>(null), [over, setOver] = useState(false), timer = useRef(0), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (id !== 'hello') return; let live = true; bringAll().then(a => { if (live) setTongues(a.list); }, () => { if (live) setLost(true); }); return () => { live = false; }; }, [id]);
  const next = useCallback((k: number) => { const a = draw(k); if (a) { used.current.add(a.key); if (used.current.size > 150) used.current.clear(); } setQ(a); setMark(null); setOver(false); }, [draw]);
  // the first question, once there is something to ask about
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (id !== 'hello' || tongues) next(0); return () => window.clearTimeout(timer.current); }, [id, next, tongues]);
  useEffect(() => { box.current?.querySelector<HTMLElement>('[data-first]:not(:disabled)')?.focus({ preventScroll: true }); }, [q, over]);
  const answer = (ok: boolean, pick: number | string) => {
    if (mark || !q) return; unlockAudio(); setMark({ ok, pick }); if (ok) play('chime', { vol: 0.45, rate: 1 + Math.min(12, n) * 0.05 }); else play('thud', { vol: 0.5 });
    if (ok) { const k = n + 1; setN(k); onRight(k); timer.current = window.setTimeout(() => next(k), q.k === 'order' || q.k === 'when' || q.k === 'map' ? RIGHT + 700 : RIGHT); } else { onOver(n); timer.current = window.setTimeout(() => setOver(true), WRONG); }
  };
  const again = () => { setN(0); next(0); };
  return <GameFrame name={name} best={best} run={n} onClose={onClose}>
    <div ref={box} className={s.ask} key={q?.key ?? 'none'}>
      {lost ? <p role="alert">The languages did not load. Check your connection and try again.</p> : !q ? (id === 'reverse' ? <p>Make a few more things first.</p> : null) : q.k === 'joke' ? <div className={s.paper}><small>{q.year}</small><p>{q.text}</p><div>{([['Real', true], ['Joke', false]] as const).map(([t, v], i) => <button key={t} type="button" data-first={i === 0 ? '' : undefined} className={s.opt} disabled={!!mark} data-was={!mark ? undefined : q.real === v ? 'right' : 'wrong'} onClick={() => answer(q.real === v, i)}><b>{t}</b></button>)}</div></div>
        : q.k === 'pick' ? <>{q.top && <div className={s.sum}>{([q.top.have, null, q.top.makes] as const).map((x, i) => { const o = x ? itemOf(engine.db, x) : null; return <span key={i} className={s.part}>{i === 1 ? <b className={s.gap}>{mark ? <Glyph node={itemOf(engine.db, q.opts[q.right].id)!} /> : '?'}</b> : o && <i className={s.pic}><Glyph node={o} /></i>}<small>{o?.n ?? '\u00a0'}</small>{i < 2 && <u aria-hidden="true">{i === 0 ? '+' : '='}</u>}</span>; })}</div>}{q.bones && <Skeleton id={q.bones} />}<div className={s.opts} data-two={q.opts.length === 2 || undefined}>{q.opts.map((o, i) => <Card key={o.id} o={o} i={i} engine={engine} mark={mark} right={q.right} big={q.opts.length === 2} onPick={k => answer(k === q.right, k)} />)}</div></>
          : q.k === 'when' ? <When key={q.key} q={q} engine={engine} mark={mark} onAnswer={answer} /> : q.k === 'order' ? <Order key={q.key} q={q} engine={engine} mark={mark} onAnswer={answer} /> : <Hello q={q} mark={mark} onAnswer={answer} />}
    </div>
    {over && <div className={s.round}><p className={s.tally} role="status">{n} in a row</p><button type="button" className={s.go} data-first="" ref={e => { e?.focus({ preventScroll: true }); }} onClick={again}>Again</button></div>}
  </GameFrame>;
}
