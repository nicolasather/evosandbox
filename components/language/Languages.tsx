'use client';
import { useSight } from '@/lib/story/live';
import { useDoors } from '@/lib/story/doors';
import { useEffect, useMemo, useRef, useState } from 'react';
import { aloud, bringAll, colourOf, count, FAMILY, familyName, find, kinOf, landName, PICKS, STATES, STORIES, type All, type State, type Tongue } from '@/lib/language/all';
import { createTongues, type Globe, type Tag } from './globe3d';
import css from './Languages.module.css';

/* THE LANGUAGES of the Earth (owner, 31/12/2026: "explore language, quite a few, even extinct ones"): all that are known, nearly eight thousand, each a light where it is at home.
   Coloured by family or by how it is doing; or one word, said all over the world. Press a light, or look for a name. */
type View = 'family' | 'state' | 'word';
const VIEWS: readonly [View, string][] = [['family', 'Families'], ['state', 'Alive or silent'], ['word', 'One word']];
/** the voice of the browser, if it has one for this language */
function voiceFor(code: string): SpeechSynthesisVoice | null { if (!code || typeof speechSynthesis === 'undefined') return null; const l = code.toLowerCase(), all = speechSynthesis.getVoices(); return all.find(v => v.lang.toLowerCase().replace('_', '-') === l) ?? all.find(v => v.lang.toLowerCase().split(/[-_]/)[0] === l.split('-')[0]) ?? null; }
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Card({ a, t, onPick, onFamily, onClose }: { a: All; t: Tongue; onPick: (t: Tongue) => void; onFamily: (f: number) => void; onClose: () => void }) {
  const s = t.story ? STORIES[t.story] : null, fam = t.fam >= 0 ? a.families[t.fam] : null, kin = kinOf(a, t), [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null), lands = t.land.slice(0, 4).map(landName), st = STATES[t.state];
  useEffect(() => { const f = () => setVoice(voiceFor(s?.voice ?? '')), q = window.setTimeout(f, 0); if (typeof speechSynthesis !== 'undefined') speechSynthesis.addEventListener?.('voiceschanged', f); return () => { window.clearTimeout(q); if (typeof speechSynthesis !== 'undefined') { speechSynthesis.removeEventListener?.('voiceschanged', f); speechSynthesis.cancel(); } }; }, [s]);
  const speak = () => { if (!voice || !s) return; speechSynthesis.cancel(); for (const w of [aloud(s.hello), aloud(s.three)]) if (w) { const u = new SpeechSynthesisUtterance(w); u.voice = voice; u.lang = voice.lang; u.rate = 0.85; speechSynthesis.speak(u); } };
  const words = a.words.map((w, i) => [w, t.say[i] ?? ''] as const).filter(w => w[1]);
  return (
    <section className={css.card} aria-live="polite" data-testid="language-card">
      <button type="button" className={css.shut} onClick={onClose} aria-label="Close">×</button>
      <h3>{t.n}</h3>{s && s.own.toLowerCase() !== t.n.toLowerCase() && <p className={css.own} lang={s.voice.split('-')[0] || undefined}>{s.own}</p>}
      <p className={css.state}><i style={{ background: st.c }} />{t.state === 6 && !s?.who.startsWith('silent') && !s ? `Silent${t.last ? `, last heard about ${t.last.replace(/^-(\d+)$/, '$1 BC')}` : ''}` : t.kind === 3 ? 'Made by one person' : st.n}{lands.length > 0 && <span>{lands.join(', ')}{t.land.length > 4 ? ' and others' : ''}</span>}</p>
      {s && <><p className={css.who}>{/^[\d.]/.test(s.who) ? `${s.who} speak it` : cap(s.who)}</p>
        {s.hello && <div className={css.hello}><div><b lang={s.voice.split('-')[0] || undefined}>{s.hello}</b><span>{s.say}</span></div>{voice && <button type="button" onClick={speak}>Hear it</button>}</div>}
        <p className={css.lead}>{s.t}</p>
        {(s.three || s.water) && <dl className={css.pairs}>{s.three && <div><dt>One, two, three</dt><dd>{s.three}</dd></div>}{s.water && <div><dt>Water</dt><dd>{s.water}</dd></div>}</dl>}</>}
      {!s && !words.length && <p className={css.lead}>{t.state === 6 ? 'Nobody wrote its words down, or nearly nobody.' : t.kind === 1 ? 'Hands and face speak it.' : 'Few outsiders have ever learned it.'}</p>}
      {words.length > 0 && <><h4>How it sounds</h4><dl className={css.words}>{words.map(([w, x]) => <div key={w}><dt>{w}</dt><dd>{x}</dd></div>)}</dl></>}
      <h4>Its family</h4>{fam ? <><p className={css.links}><button type="button" onClick={() => onFamily(t.fam)}><i style={{ background: colourOf(fam[0]) }} />{familyName(fam[0])}, {fam[1]} languages</button></p>{kin.length > 0 && <p className={css.links}>{kin.map(k => <button key={k.i} type="button" onClick={() => onPick(k)}>{k.n}</button>)}</p>}</> : <p>None. It has no known relative on Earth.</p>}
    </section>);
}

export function Languages({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), globe = useRef<Globe | null>(null), close = useRef<HTMLButtonElement>(null), [a, setA] = useState<All | null>(null), [state, setState] = useState<'wait' | 'go' | 'none' | 'failed'>('wait'), [view, setView] = useState<View>('family'), [fam, setFam] = useState<number | null>(null), [st, setSt] = useState<State | null>(null), [word, setWord] = useState(3), [pick, setPick] = useState<Tongue | null>(null), [tags, setTags] = useState<readonly Tag[]>([]), [q, setQ] = useState('');
  useEffect(() => { close.current?.focus({ preventScroll: true }); let off = false, g: Globe | null = null; void bringAll().then(d => { if (off) return; setA(d); g = globe.current = createTongues(box.current!, d.list, { pick: i => setPick(i === null ? null : d.list[i]), tags: setTags, lost: () => setState('none') }); setState(g ? 'go' : 'none'); }, () => { if (!off) setState('failed'); }); return () => { off = true; g?.dispose(); globe.current = null; }; }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.stopPropagation(); if (pick) setPick(null); else onClose(); }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose, pick]);
  useEffect(() => { globe.current?.go(pick, !!pick && !pick.story); }, [pick, state]);
  const fams = useMemo(() => (a ? a.families.map((f, i) => ({ i, n: f[0], c: f[1] })).sort((p, r) => r.c - p.c) : []), [a]), alone = useMemo(() => (a ? a.list.filter(t => t.fam < 0).length : 0), [a]);
  useEffect(() => {
    const g = globe.current; if (!g || !a) return; const hue = a.families.map(f => colourOf(f[0])), has = (t: Tongue) => (view === 'word' ? !!t.say[word] : view === 'family' ? fam === null || t.fam === fam : st === null || t.state === st);
    g.paint(t => [view === 'state' ? STATES[t.state].c : t.fam >= 0 ? hue[t.fam] : '#f4ecd8', has(t) ? 1 : view === 'word' ? 0 : 0.1]);
    const first = new Map([...PICKS[0].of, ...Object.keys(STORIES)].map((k, i) => [k, i])), rank = (t: Tongue) => (t.story ? (first.get(t.story) ?? 300) : 1000 + ((t.i * 7919) % 5000)); g.wish(a.list.filter(has).sort((p, r) => rank(p) - rank(r)).map(t => t.i), view === 'word');
  }, [a, view, fam, st, word, state]);
  useDoors('hello echo');
  useSight('silent', view === 'state' && state === 'go', () => box.current?.getBoundingClientRect());
  const hits = useMemo(() => (a ? find(a, q) : []), [a, q]), choose = (t: Tongue) => { setPick(t); setQ(''); }, byStory = useMemo(() => new Map(a?.list.filter(t => t.story).map(t => [t.story, t]) ?? []), [a]), about = fam !== null && a ? a.families[fam] : null;
  return (
    <div className={css.page} role="dialog" aria-label="Languages" data-testid="languages" data-state={state}>
      <div ref={box} className={css.stage} data-on={state === 'go' || undefined} />
      {a && state === 'go' && <div className={css.tags} aria-hidden="true">{tags.map(g => { const t = a.list[g.i]; return <button key={g.i} type="button" tabIndex={-1} data-on={pick?.i === g.i || undefined} style={{ transform: `translate3d(${g.x.toFixed(1)}px,${g.y.toFixed(1)}px,0)` }} onClick={() => setPick(t)}>{view === 'word' ? <><b>{t.say[word]}</b><i>{t.n}</i></> : <i>{t.n}</i>}</button>; })}</div>}
      <aside className={css.side}>
        <h2>Languages</h2>
        <div className={css.find}><input type="search" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && hits[0]) choose(hits[0]); }} placeholder="Find any language" aria-label="Find any language" />{hits.length > 0 && <ul>{hits.map(t => <li key={t.i}><button type="button" onClick={() => choose(t)}>{t.n}<span>{t.land[0] ? landName(t.land[0]) : ''}</span></button></li>)}</ul>}</div>
        <div className={css.views} role="group" aria-label="What the colours show">{VIEWS.map(([v, n]) => <button key={v} type="button" aria-pressed={view === v} onClick={() => { setView(v); setFam(null); setSt(null); }}>{n}</button>)}</div>
        {a && view === 'family' && <ul className={css.legend}>{fams.slice(0, 16).map(f => <li key={f.n}><button type="button" aria-pressed={fam === f.i} onClick={() => setFam(o => (o === f.i ? null : f.i))}><i style={{ background: colourOf(f.n) }} />{familyName(f.n)}<span>{f.c.toLocaleString('en-US')}</span></button></li>)}<li className={css.rest}>{fams.length - 16} smaller families, and {alone} languages without any relative</li></ul>}
        {a && view === 'state' && <ul className={css.legend}>{([1, 2, 3, 4, 5, 6] as const).map(s => <li key={s}><button type="button" aria-pressed={st === s} onClick={() => setSt(o => (o === s ? null : s))}><i style={{ background: STATES[s].c }} />{STATES[s].n}<span>{count(a, s).toLocaleString('en-US')}</span></button><p>{STATES[s].t}</p></li>)}</ul>}
        {a && view === 'word' && <div className={css.chips} role="group" aria-label="Which word">{a.words.map((w, i) => <button key={w} type="button" aria-pressed={word === i} onClick={() => setWord(i)}>{w}</button>)}</div>}
      </aside>
      <button ref={close} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>
      {a && (pick ? <Card key={pick.i} a={a} t={pick} onPick={choose} onFamily={f => { setView('family'); setFam(f); setPick(null); }} onClose={() => setPick(null)} />
        : about ? <section className={css.card} key={about[0]}><button type="button" className={css.shut} onClick={() => setFam(null)} aria-label="Close">×</button><h3>{familyName(about[0])}</h3><p className={css.own}>{about[1].toLocaleString('en-US')} languages</p>{FAMILY[about[0]] && <p className={css.lead}>{FAMILY[about[0]].t}</p>}<p className={css.links}>{a.list.filter(t => t.fam === fam && t.story).slice(0, 26).map(t => <button key={t.i} type="button" onClick={() => choose(t)}>{t.n}</button>)}</p></section>
          : <section className={css.card} key="all"><h3>{a.list.length.toLocaleString('en-US')} languages</h3><p className={css.lead}>{view === 'word' ? `How the Earth says "${a.words[word]}". Where neighbours sound alike, they are often kin.` : `${count(a, 6).toLocaleString('en-US')} of them are silent. ${(count(a, 3) + count(a, 4) + count(a, 5)).toLocaleString('en-US')} more are no longer passed on to all children.`}</p>{PICKS.map(p => <div key={p.n}><h4>{p.n}</h4><p className={css.links}>{p.of.map(k => byStory.get(k)).filter((t): t is Tongue => !!t).map(t => <button key={t.i} type="button" onClick={() => choose(t)}>{t.n}</button>)}</p></div>)}</section>)}
      {state === 'wait' && <p className={css.wait} role="status">Bringing the languages</p>}{state === 'failed' && <p className={css.wait} role="alert">The languages could not be fetched. Close the page and open it again.</p>}
    </div>);
}
