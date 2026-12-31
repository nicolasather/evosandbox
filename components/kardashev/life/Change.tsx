'use client';
import { useEffect, useRef, useState } from 'react';
import { breed, FINCH, finches, heirs, herd, hunt, mean, moths, peace, rng, seen, TUSK, winnow, type Moth } from '@/lib/life/change';
import { Shape } from './Shape';
import css from './Life.module.css';

/* Evolution that people have watched (made plain 31/12/2026: the owner found it confusing twice). Three cases, each with the same four things and no more: a question, two things
   one can do, one number before and after, and one sentence that says why. What was really counted lies behind a line of its own. */

type Case = 'moth' | 'finch' | 'tusk';
const CASES: readonly [Case, string][] = [['moth', 'Moths'], ['finch', 'Finches'], ['tusk', 'Elephants']];
interface Told { was: string; now: string; what: string; why: string }
/** picture on the left; on the right the question, what one can do, and what came of it */
function Plain({ q, begin, acts, busy, told, real, id, children }: { q: string; begin: string; acts: readonly [string, () => void][]; busy: boolean; told: Told | null; real: React.ReactNode; id: string; children: React.ReactNode }) {
  return (
    <div className={css.split}>
      <section className={css.crown}>{children}</section>
      <section className={css.card} data-testid={id}>
        <h3>{q}</h3>
        <p className={css.lead}>{told && !busy ? told.why : begin}</p>
        <p className={css.choose}>{acts.map(([n, go]) => <button key={n} type="button" disabled={busy} onClick={go}>{n}</button>)}</p>
        {told && <p className={css.turned} aria-live="polite"><span>{told.what}</span><b>{told.was}</b><i aria-label="became">→</i><b data-now="">{told.now}</b></p>}
        <details className={css.more}><summary>What was really seen</summary><p className={css.seen}>{real}</p></details>
      </section>
    </div>);
}
/** runs `n` generations, one after the other, slowly enough to be watched */
function useRuns(): [boolean, (n: number, ms: number, one: (i: number) => void) => void] {
  const [busy, setBusy] = useState(false), t = useRef(0); useEffect(() => () => window.clearTimeout(t.current), []);
  return [busy, (n, ms, one) => { setBusy(true); let i = 0; const next = () => { one(i++); if (i < n) t.current = window.setTimeout(next, ms); else t.current = window.setTimeout(() => setBusy(false), ms * 0.6); }; next(); }];
}
const pct = (v: number): string => `${Math.round(v * 100)}%`;

/** Bark, drawn by code: a pale trunk with lichen, or the same one under soot. */
const MARKS = (() => { const r = rng(7); return Array.from({ length: 150 }, () => ({ x: r() * 100, y: r() * 100, l: 3 + r() * 15, w: 0.12 + r() * 0.42, k: r() })); })();
function Bark({ soot }: { soot: number }) {
  const c = (a: number, b: number) => Math.round(a + (b - a) * soot);
  return <svg className={css.bark} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill={`rgb(${c(188, 47)},${c(184, 43)},${c(170, 41)})`} />{MARKS.map((m, i) => <path key={i} d={`M${m.x} ${m.y}q${(m.k - 0.5) * 1.6} ${m.l / 2} 0 ${m.l}`} stroke={m.k > 0.5 ? `rgb(${c(132, 26)},${c(124, 24)},${c(110, 23)})` : `rgb(${c(214, 66)},${c(214, 61)},${c(200, 57)})`} strokeWidth={m.w} fill="none" />)}</svg>;
}
function Wing({ m, soot }: { m: Moth; soot: number }) {
  const c = m.dark ? ['#2b2725', '#191614', '#3a3431'] : ['#bdb8a8', '#8b8577', '#d6d2c3']; return <svg viewBox="-30 -22 60 44" style={{ rotate: `${m.a}deg` }} aria-hidden="true"><path d="M0 0Q-15 6-13 14-7 18 0 9 7 18 13 14 15 6 0 0Z" fill={c[0]} stroke={c[2]} strokeWidth=".6" /><path d="M0-9Q-14-7-28 4-29 9-24 11-12 11 0 4 12 11 24 11 29 9 28 4 14-7 0-9Z" fill={c[0]} stroke={c[2]} strokeWidth=".7" /><path d="M-22 3l2 3 -1 4M-15-2l2 4 -2 6M-8-5l1 5 -2 5M22 3l-2 3 1 4M15-2l-2 4 2 6M8-5l-1 5 2 5" stroke={c[2]} strokeWidth="1.3" fill="none" /><path d="M-2.5-10Q0-13 2.5-10L2 9Q0 14-2 9Z" fill={c[1]} /><path d="M-1-10Q-3-15-9-16M1-10Q3-15 9-16" stroke={c[1]} strokeWidth="1" fill="none" /><title>{seen(m.dark, soot) > 0.6 ? 'easy to see' : 'hard to see'}</title></svg>;
}

const SUMMERS = 10, EATEN = 14;
function MothCase() {
  const dice = useRef(rng(11)), share = useRef(0.06), [list, setList] = useState<Moth[]>(() => moths(0.06, rng(5))), here = useRef(list), [soot, setSoot] = useState(0), [told, setTold] = useState<Told | null>(null), [busy, run] = useRuns();
  const go = (black: number) => { const was = share.current; setSoot(black); run(SUMMERS, 480, () => { const got = hunt(here.current, EATEN, black, dice.current); share.current = heirs(here.current.filter(m => !got.has(m.id))); here.current = moths(share.current, dice.current); setList(here.current);
    setTold({ was: pct(was), now: pct(share.current), what: 'Dark moths, after ten summers', why: black ? 'On black bark a pale moth is easy to see. Birds ate the pale ones, so mostly dark ones had young, and those are dark too.' : 'On clean bark a dark moth is easy to see. Birds ate the dark ones, so mostly pale ones had young, and those are pale too.' }); }); };
  return <Plain id="moth-card" q="Why did the moths turn black?" begin="These moths rest on a tree. Birds eat those that they can see. What happens when smoke blackens the bark?" busy={busy} told={told} acts={[['Blacken the bark', () => go(1)], ['Clean the air', () => go(0)]]} real={<>In 1848 a dark peppered moth was a rarity in Manchester. In 1895 98 of 100 were dark. After the clean air laws of the 1950s the pale ones came back, and today nearly all are pale. Michael Majerus put out 4,864 moths in his garden over six years and watched the birds: the dark ones were eaten more often on clean trees.<small>L. Cook and others, Biology Letters 2012</small></>}>
    <div className={css.trunk} data-testid="moth-trunk"><Bark soot={soot} />{list.map(m => <span key={m.id} className={css.moth} style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}><Wing m={m} soot={soot} /></span>)}</div></Plain>;
}

/** A finch's head whose beak is as deep as the average. */
function Beak({ d }: { d: number }) { const k = Math.max(5, (d - 8.2) * 9 + 8); return <svg viewBox="0 0 170 110" className={css.beak} aria-hidden="true"><path d="M6 106C2 60 22 18 66 18c30 0 46 20 47 40 1 26-22 48-49 48Z" fill="#4c4338" /><path d={`M106 ${56 - k * 0.62}Q142 ${52 - k * 0.2} 162 60Q140 ${64 + k * 0.4} 108 ${58 + k * 0.62}Z`} fill="#b39a72" /><path d="M108 59Q136 58 160 60" stroke="#5d4c34" strokeWidth="1.6" fill="none" /><circle cx="82" cy="46" r="6" fill="#0c0a08" /><circle cx="84" cy="44" r="1.8" fill="#efe9dc" /></svg>; }

const FLOCK = 24, YEARS = 3;
function FinchCase() {
  const dice = useRef(rng(1977)), birds = useRef<number[]>(finches(rng(1973))), [shown, setShown] = useState<{ d: number; dead: boolean }[]>(() => finches(rng(1973)).slice(0, FLOCK).map(d => ({ d, dead: false }))), [told, setTold] = useState<Told | null>(null), [busy, run] = useRuns();
  const go = (s: 'dry' | 'wet') => { const was = mean(birds.current); let left: number[] = []; run(YEARS * 2, 900, i => {
    if (i % 2 === 0) { left = winnow(birds.current, s, dice.current); const live = new Set(left); setShown(birds.current.slice(0, FLOCK).map(d => ({ d, dead: !live.has(d) }))); return; }
    birds.current = breed(left, FINCH.size, dice.current); setShown(birds.current.slice(0, FLOCK).map(d => ({ d, dead: false })));
    setTold({ was: `${was.toFixed(1)} mm`, now: `${mean(birds.current).toFixed(1)} mm`, what: 'Average depth of a beak, after three such years', why: s === 'dry' ? 'Only large, hard seeds were left. Birds with small beaks could not crack them and starved. The others passed on their deep beaks.' : 'Small, soft seeds were everywhere. Small beaks pick them up faster, so these birds had more young, with small beaks.' }); }); };
  return <Plain id="finch-card" q="Can the weather change a beak?" begin="These finches live on seeds. Some have deep beaks, some small ones. What happens when it does not rain?" busy={busy} told={told} acts={[['Let it stay dry', () => go('dry')], ['Let it pour', () => go('wet')]]} real={<>On the small island of Daphne Major, Peter and Rosemary Grant measured every finch from 1973 on. In the drought of 1977 more than four in five of the medium ground finches died. The next generation had beaks about half a millimetre deeper. After the floods of El Niño in 1983 it went the other way.<small>P. Boag and P. Grant, Science 1981; H. Gibbs and P. Grant, Nature 1987</small></>}>
    <div className={css.flock} data-testid="flock">{shown.map((b, i) => <span key={i} data-dead={b.dead || undefined}><Beak d={b.d} /></span>)}</div></Plain>;
}

function TuskCase() {
  const share = useRef(TUSK.before), alive = useRef(1), [view, setView] = useState({ share: TUSK.before, alive: 1 }), [told, setTold] = useState<Told | null>(null), [busy, run] = useRuns();
  const go = (war: boolean) => { const was = share.current; run(war ? 3 : 6, 900, () => { if (war) { const r = herd(share.current, 0.9); share.current = r.share; alive.current = Math.max(0.12, alive.current * Math.max(0.45, r.left)); } else { share.current = peace(share.current); alive.current = Math.min(1, alive.current * 1.6); } setView({ share: share.current, alive: alive.current });
    setTold({ was: pct(was), now: pct(share.current), what: 'Females without tusks', why: war ? 'Hunters shot those with tusks. Those born without were left alone and had young, and many of these have no tusks either.' : 'Nobody is shot for ivory any more. Tusks are useful for digging and for bark, so those that have them do better again.' }); }); };
  const cows = Array.from({ length: TUSK.herd }, (_, i) => ({ here: ((i * 23) % TUSK.herd) / TUSK.herd < view.alive, bare: ((i * 37) % 100) / 100 < view.share }));
  return <Plain id="tusk-card" q="Why do some elephants have no tusks?" begin="A few females, the brown ones here, are born without tusks. What happens when hunters come for ivory?" busy={busy} told={told} acts={[['Hunters come', () => go(true)], ['Let there be peace', () => go(false)]]} real={<>In Gorongosa in Mozambique soldiers of both sides shot elephants for ivory from 1977 to 1992. More than nine in ten were killed. Before the war 18.5 percent of the females had no tusks, after it 50.9 percent. The gene behind it seems to be deadly for sons, and so it does not win for ever.<small>S. Campbell-Staton and others, Science 2021</small></>}>
    <div className={css.herd} data-testid="herd">{cows.map((c, i) => <span key={i} data-here={c.here || undefined} data-bare={c.bare || undefined}><Shape shape={c.bare ? 'bareelephant' : 'elephant'} size={ELE} w={74} h={54} /></span>)}</div></Plain>;
}
const ELE = ['s', 3] as const;

export function Change() {
  const [c, setC] = useState<Case>('moth');
  return (
    <div className={css.cases} id="life-case">
      <div className={css.caseTop}><nav className={css.places} aria-label="Cases">{CASES.map(([id, n]) => <button key={id} type="button" aria-current={c === id || undefined} onClick={() => setC(id)}>{n}</button>)}</nav></div>
      {c === 'moth' ? <MothCase /> : c === 'finch' ? <FinchCase /> : <TuskCase />}
    </div>
  );
}
