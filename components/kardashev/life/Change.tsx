'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { breed, FINCH, finches, heirs, herd, hunt, mean, moths, MOTHS, peace, rng, seen, TUSK, winnow, type Moth, type Season } from '@/lib/life/change';
import { Shape } from './Shape';
import type { Chips } from './LifeLab';
import css from './Life.module.css';

/* Evolution that people have watched. Three small populations to try it on: moths, where the player is the bird; finches, where the player makes the
   weather; elephants, where the player decides how many hunters there are. Beside each stands what was really counted. */

type Case = 'moth' | 'finch' | 'tusk';
const CASES: readonly [Case, string][] = [['moth', 'Moths and smoke'], ['finch', 'Finches and drought'], ['tusk', 'Elephants and ivory']];
/** moths a bird catches before the night is over */
export const CATCH = 14;

/** Bark, drawn by code: a pale trunk with lichen, or the same one under soot. */
const MARKS = (() => { const r = rng(7); return Array.from({ length: 150 }, () => ({ x: r() * 100, y: r() * 100, l: 3 + r() * 15, w: 0.12 + r() * 0.42, k: r() })); })();
function Bark({ soot }: { soot: number }) {
  const c = (a: number, b: number) => Math.round(a + (b - a) * soot);
  return <svg className={css.bark} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill={`rgb(${c(188, 47)},${c(184, 43)},${c(170, 41)})`} />{MARKS.map((m, i) => <path key={i} d={`M${m.x} ${m.y}q${(m.k - 0.5) * 1.6} ${m.l / 2} 0 ${m.l}`} stroke={m.k > 0.5 ? `rgb(${c(132, 26)},${c(124, 24)},${c(110, 23)})` : `rgb(${c(214, 66)},${c(214, 61)},${c(200, 57)})`} strokeWidth={m.w} fill="none" />)}</svg>;
}
function Wing({ m, soot }: { m: Moth; soot: number }) {
  const c = m.dark ? ['#2b2725', '#191614', '#3a3431'] : ['#bdb8a8', '#8b8577', '#d6d2c3']; return <svg viewBox="-30 -22 60 44" style={{ rotate: `${m.a}deg` }} aria-hidden="true"><path d="M0 0Q-15 6-13 14-7 18 0 9 7 18 13 14 15 6 0 0Z" fill={c[0]} stroke={c[2]} strokeWidth=".6" /><path d="M0-9Q-14-7-28 4-29 9-24 11-12 11 0 4 12 11 24 11 29 9 28 4 14-7 0-9Z" fill={c[0]} stroke={c[2]} strokeWidth=".7" /><path d="M-22 3l2 3 -1 4M-15-2l2 4 -2 6M-8-5l1 5 -2 5M22 3l-2 3 1 4M15-2l-2 4 2 6M8-5l-1 5 2 5" stroke={c[2]} strokeWidth="1.3" fill="none" /><path d="M-2.5-10Q0-13 2.5-10L2 9Q0 14-2 9Z" fill={c[1]} /><path d="M-1-10Q-3-15-9-16M1-10Q3-15 9-16" stroke={c[1]} strokeWidth="1" fill="none" /><title>{seen(m.dark, soot) > 0.6 ? 'easy to see' : 'hard to see'}</title></svg>;
}

function MothGame() {
  const seed = useRef(11), dice = useMemo(() => rng(11), []);
  const [soot, setSoot] = useState(0), [share, setShare] = useState(0.06), [list, setList] = useState<Moth[]>(() => moths(0.06, rng(5))), [got, setGot] = useState<ReadonlySet<number>>(new Set()), [past, setPast] = useState<number[]>([0.06]);
  const done = got.size >= CATCH, night = (left: readonly Moth[]) => { const s = heirs(left); setShare(s); setPast(p => [...p.slice(-23), s]); setList(moths(s, rng((seed.current += 13)))); setGot(new Set()); };
  const eat = (id: number) => { if (done || got.has(id)) return; setGot(g => new Set(g).add(id)); };
  const alone = () => night(list.filter(m => !hunt(list, CATCH, soot, dice).has(m.id)));
  const again = () => { setSoot(0); setShare(0.06); setPast([0.06]); setList(moths(0.06, rng((seed.current += 7)))); setGot(new Set()); };
  return (
    <div className={css.split}>
      <section className={css.crown}>
        <div className={css.trunk} data-testid="moth-trunk"><Bark soot={soot} />{list.map(m => !got.has(m.id) && <button key={m.id} type="button" className={css.moth} style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }} aria-label={`A ${m.dark ? 'dark' : 'pale'} moth`} onPointerDown={() => eat(m.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); eat(m.id); } }}><Wing m={m} soot={soot} /></button>)}
          {done && <div className={css.night}><p>You are full. {MOTHS - CATCH} moths are left, {list.filter(m => m.dark && !got.has(m.id)).length} of them dark. Their young will look like them.</p><button type="button" onClick={() => night(list.filter(m => !got.has(m.id)))}>The next summer</button></div>}
        </div>
        <label className={css.morph}><span>Clean bark</span><input type="range" min={0} max={100} value={soot * 100} aria-label="Soot on the bark" onChange={e => setSoot(Number(e.target.value) / 100)} /><span>Black with soot</span></label>
      </section>
      <section className={css.card} data-testid="moth-card">
        <h3>You are the bird</h3>
        <p className={css.lead}>Catch {CATCH} moths as fast as you can. Then look at the next summer. Then blacken the bark and go on.</p>
        <p className={css.count}><b>{Math.round(share * 100)}%</b> of the moths are dark<span>{got.size} of {CATCH} caught</span></p>
        <Bars values={past} label="Share of dark moths, summer by summer" />
        <p className={css.links}><button type="button" className={css.main} onClick={alone}>Let the birds do it</button><button type="button" onClick={again}>Begin again</button></p>
        <h4>What was really seen</h4>
        <p className={css.seen}>In 1848 a dark peppered moth was a rarity in Manchester. In 1895 98 of 100 were dark. After the clean air laws of the 1950s the pale ones came back, and today nearly all are pale. Michael Majerus put out 4,864 moths in his garden over six years and watched the birds: the dark ones were eaten more often on clean trees.<small>L. Cook and others, Biology Letters 2012</small></p>
      </section>
    </div>
  );
}

/** How often each size turns up; the line is the average. */
function Heap({ birds, was }: { birds: readonly number[]; was: number }) {
  const from = 6.2, to = 13.4, n = 30, bins = new Array<number>(n).fill(0); for (const b of birds) bins[Math.max(0, Math.min(n - 1, Math.floor(((b - from) / (to - from)) * n)))]++; const top = Math.max(26, ...bins), m = mean(birds), X = (v: number) => ((v - from) / (to - from)) * 720;
  return <svg className={css.heap} viewBox="0 0 720 300" role="img" aria-label={`Beaks of ${birds.length} birds, ${m.toFixed(2)} millimetres deep on average`}>{bins.map((c, i) => <rect key={i} x={(i / n) * 720 + 1.5} width={720 / n - 3} y={262 - (c / top) * 236} height={(c / top) * 236} />)}<line className={css.wasLine} x1={X(was)} x2={X(was)} y1={14} y2={262} /><line className={css.isLine} x1={X(m)} x2={X(m)} y1={6} y2={262} /><text x={X(m) + 8} y={20}>{m.toFixed(1)} mm</text>{[7, 8, 9, 10, 11, 12, 13].map(v => <text key={v} className={css.axisText} x={X(v)} y={286} textAnchor="middle">{v}</text>)}</svg>;
}
/** A finch's head whose beak is as deep as the average. */
function Beak({ d }: { d: number }) { const k = (d - 8) * 5.2 + 13; return <svg viewBox="0 0 170 110" className={css.beak} aria-hidden="true"><path d="M6 106C2 60 22 18 66 18c30 0 46 20 47 40 1 26-22 48-49 48Z" fill="#4c4338" /><path d={`M106 ${56 - k * 0.62}Q142 ${52 - k * 0.2} 162 60Q140 ${64 + k * 0.4} 108 ${58 + k * 0.62}Z`} fill="#b39a72" /><path d="M108 59Q136 58 160 60" stroke="#5d4c34" strokeWidth="1.6" fill="none" /><circle cx="82" cy="46" r="6" fill="#0c0a08" /><circle cx="84" cy="44" r="1.8" fill="#efe9dc" /></svg>; }

function FinchCase() {
  const dice = useRef(rng(1977)), [birds, setBirds] = useState<number[]>(() => finches(rng(1973))), [first] = useState(() => mean(birds)), [log, setLog] = useState<{ s: Season; left: number; m: number }[]>([]), m = mean(birds);
  const year = (s: Season) => { const left = winnow(birds, s, dice.current), next = breed(left, FINCH.size, dice.current); setBirds(next); setLog(l => [...l.slice(-11), { s, left: left.length / birds.length, m: mean(next) }]); };
  const last = log[log.length - 1], WORD: Record<Season, string> = { dry: 'A drought', wet: 'A very wet year', usual: 'A usual year' };
  return (
    <div className={css.split}>
      <section className={css.crown}>
        <div className={css.finch}><Beak d={m} /><p><b>{m.toFixed(1)} mm</b>the average depth of a beak<span>{first.toFixed(1)} mm when you began</span></p></div>
        <Heap birds={birds} was={first} />
        <p className={css.fine}>{FINCH.size} birds, by the depth of the beak in millimetres. Dashed: the average when you began.</p>
      </section>
      <section className={css.card} data-testid="finch-card">
        <h3>You make the weather</h3>
        <p className={css.lead}>In a drought the small seeds are soon eaten. Large, hard ones are left, and only a deep beak can crack them.</p>
        <p className={css.links}><button type="button" className={css.main} onClick={() => year('dry')}>Drought</button><button type="button" onClick={() => year('wet')}>Very wet year</button><button type="button" onClick={() => year('usual')}>Usual year</button><button type="button" onClick={() => { dice.current = rng(1977); setBirds(finches(rng(1973))); setLog([]); }}>Begin again</button></p>
        {last && <p className={css.count} aria-live="polite"><b>{Math.round(last.left * 100)}%</b> came through<span>{WORD[last.s]}. Their young have beaks of {last.m.toFixed(2)} mm on average.</span></p>}
        {log.length > 1 && <ol className={css.log}>{log.map((l, i) => <li key={i}><span>{WORD[l.s]}</span>{Math.round(l.left * 100)}% lived<b>{l.m.toFixed(2)} mm</b></li>)}</ol>}
        <h4>What was really seen</h4>
        <p className={css.seen}>On the small island of Daphne Major, Peter and Rosemary Grant measured every finch from 1973 on. In the drought of 1977 more than four in five of the medium ground finches died. The next generation had beaks about half a millimetre deeper. After the floods of El Niño in 1983 it went the other way.<small>P. Boag and P. Grant, Science 1981; H. Gibbs and P. Grant, Nature 1987</small></p>
      </section>
    </div>
  );
}

function TuskCase() {
  const [hunters, setHunters] = useState(0), [past, setPast] = useState<number[]>([TUSK.before]), [alive, setAlive] = useState(1), share = past[past.length - 1];
  const next = () => { const h = hunters / 100, r = h > 0.02 ? herd(share, h) : { share: peace(share), left: 1 }; setPast(p => [...p.slice(-15), r.share]); setAlive(a => Math.min(1, Math.max(0.04, h > 0.02 ? a * r.left : a * 1.7))); };
  const cows = Array.from({ length: TUSK.herd }, (_, i) => ({ here: i < Math.max(2, Math.round(alive * TUSK.herd)), bare: ((i * 37) % 100) / 100 < share }));
  return (
    <div className={css.split}>
      <section className={css.crown}>
        <div className={css.herd} data-testid="herd">{cows.map((c, i) => <span key={i} data-here={c.here || undefined} data-bare={c.bare || undefined}><Shape shape={c.bare ? 'bareelephant' : 'elephant'} size={ELE} w={74} h={54} /></span>)}</div>
        <p className={css.fine}>The females of one park. The brown ones were born without tusks.</p>
        <label className={css.morph}><span>Peace</span><input type="range" min={0} max={100} value={hunters} aria-label="Ivory hunters" onChange={e => setHunters(Number(e.target.value))} /><span>War, and ivory pays for it</span></label>
      </section>
      <section className={css.card} data-testid="tusk-card">
        <h3>Ivory chooses</h3>
        <p className={css.lead}>Some females are born without tusks. As long as nobody hunts, that is no help. Set the hunters, then let a generation pass.</p>
        <p className={css.links}><button type="button" className={css.main} onClick={next}>One generation later</button><button type="button" onClick={() => { setPast([TUSK.before]); setAlive(1); setHunters(0); }}>Begin again</button></p>
        <p className={css.count}><b>{Math.round(share * 100)}%</b> of the females have no tusks<span>{Math.round(alive * 100)}% of the herd is there</span></p>
        <Bars values={past} label="Share without tusks, generation by generation" />
        <h4>What was really seen</h4>
        <p className={css.seen}>In Gorongosa in Mozambique soldiers of both sides shot elephants for ivory from 1977 to 1992. More than nine in ten were killed. Before the war 18.5 percent of the females had no tusks, after it 50.9 percent. The gene behind it seems to be deadly for sons, and so it does not win for ever.<small>S. Campbell-Staton and others, Science 2021</small></p>
      </section>
    </div>
  );
}
const ELE = ['s', 3] as const;

function Bars({ values, label }: { values: readonly number[]; label: string }) { return <div className={css.barsBox} role="img" aria-label={`${label}: ${values.map(v => `${Math.round(v * 100)}%`).join(', ')}`}>{values.map((v, i) => <i key={i} style={{ height: `${Math.max(2, v * 100)}%` }} />)}<span>{label}</span></div>; }

export function Change({ chips }: { chips: Chips }) {
  const [c, setC] = useState<Case>('moth'); useEffect(() => { document.getElementById('life-case')?.scrollTo?.({ top: 0 }); }, [c]);
  return (
    <div className={css.cases} id="life-case">
      <div className={css.caseTop}><nav className={css.places} aria-label="Cases">{CASES.map(([id, n]) => <button key={id} type="button" aria-current={c === id || undefined} onClick={() => setC(id)}>{n}</button>)}</nav>{chips(c === 'moth' ? ['factory', 'coal'] : c === 'finch' ? ['scientific_method'] : ['gunpowder', 'law'])}</div>
      {c === 'moth' ? <MothGame /> : c === 'finch' ? <FinchCase /> : <TuskCase />}
    </div>
  );
}
