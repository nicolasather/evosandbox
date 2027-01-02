'use client';

import { FootNote } from '@/components/story/Traces';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { Glyph } from './Glyph';
import { ExhibitArt } from './FamilyBadge';
import { Reconstruction3D } from './Reconstruction3D';
import { cn } from '@/lib/utils';
import { routePaths } from '@/lib/routes';
import { scoreResilience } from '@/lib/knowledge/resilience';
import { isTradeRoutesEnabled } from '@/lib/modes/flags';
import { revealedPhysics } from '@/lib/processing/reveal';
import { tradeStore } from '@/lib/trade/store';
import { requestReplay } from '@/lib/world/bus';
import { LOCK_MESSAGE } from '@/lib/world/progress';
import type { Engine } from '@/lib/engine';
import { retentionBus } from '@/lib/retention/bus';
import { diveStore } from '@/lib/characters/dive';
import { hubUi } from '@/lib/retention/ui';
import type { Discovery, Source } from '@/lib/types';

const RESILIENCE_LABEL: Record<string, string> = {
  stable: 'Stable', fragile: 'Fragile', 'at-risk': 'At risk',
};

/** Read-only: what would put this discovery at risk, if this game ever
 *  models loss (see lib/knowledge/). Nothing here removes or hides
 *  anything — a warning, never a countdown. Primitives and states are
 *  foundational/always-available, so they never show this. */
function ResilienceSection({ engine, node }: { engine: Engine; node: Discovery }) {
  if (!engine.has(node.id) || node.primitive || node.state) return null;
  const trade = isTradeRoutesEnabled() ? tradeStore.get() : null;
  const r = scoreResilience(node, id => engine.get(id), { homeRegion: trade?.homeRegion, routes: trade?.routes });
  if (r.state === 'stable') return null;
  return (
    <section className="sec sec-resilience">
      <h3>Knowledge resilience</h3>
      <p className="lead">
        <span className="rarity-tag" style={r.state === 'at-risk' ? { color: 'var(--ochre)' } : undefined}>
          {RESILIENCE_LABEL[r.state]}
        </span>
      </p>
      {r.factors.map(f => <p key={f.cause}>{f.note}</p>)}
    </section>
  );
}

const MATERIAL_WORD: Record<string, string> = {
  mineral: 'stone-like', wood: 'woody', bone: 'bony', fibre: 'stringy', earth: 'earthy', liquid: 'runny',
  flame: 'fiery', metal: 'metallic', glass: 'glassy', made: 'made', living: 'living', abstract: 'abstract',
};

/** A short, shareable line — never a claim, never a spoiler for anyone reading it. */
function shareText(node: Discovery, core: number): string {
  return `I discovered ${node.n} in Evolution Sandbox, my find number ${core}.`;
}

/** Share, if the browser offers it (mostly phones); otherwise copy to the clipboard.
 *  Never load-bearing: a failure or a declined share is quietly swallowed. */
function ShareButton({ node, engine }: { node: Discovery; engine: Engine }) {
  const [state, setState] = useState<'idle' | 'copied' | 'shared'>('idle');
  const onShare = async () => {
    const text = shareText(node, engine.made);
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ text, title: 'Evolution Sandbox' });
        setState('shared');
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setState('copied');
      }
    } catch { /* the person cancelled, or the browser refused — never load-bearing */ return; }
    window.setTimeout(() => setState('idle'), 2200);
  };
  return (
    <button type="button" className="chip" onClick={onShare}>
      {state === 'idle' ? 'Share this find' : state === 'copied' ? 'Copied' : 'Shared'}
    </button>
  );
}

const RARITY_LABEL: Record<string, string> = {
  common: 'Common', uncommon: 'Uncommon', rare: 'Rare', hidden: 'Hidden find',
};

function Pill({ node, engine, onOpen }: { node?: Discovery; engine: Engine; onOpen: (id: string) => void }) {
  if (!node) return null;
  const known = engine.holds(node.id);
  return (
    <button className={cn('pill', !known && 'locked')} onClick={() => onOpen(node.id)}>
      <Glyph node={node} locked={!known} />
      <span>{known ? node.n : 'Undiscovered'}</span>
    </button>
  );
}

function SourceLink({ s }: { s: Source }) {
  const general = s.scope === 'general';
  return (
    <a className={cn('src', general && 'gen')} href={s.url} target="_blank" rel="noopener noreferrer">
      <span className="src-o mono">
        <span className={`tier ${s.t}`}>{s.t}</span>{s.org}
        {general && <span className="src-scope">· general reference</span>}
      </span>
      <span className="src-t">{s.title} ↗</span>
    </a>
  );
}

function Closed({
  engine, node,
}: { engine: Engine; node: Discovery }) {
  const eraName = engine.db.eras.find(e => e.id === node.era)?.name ?? node.era;
  const d = engine.distance(node.id);
  const tier = node.stone_age_tier ? engine.gate(node.stone_age_tier) : null;
  const gate = engine.eraGate(node.era);
  const early = engine.timeLock(node);
  const status = gate
    ? `${gate.eraName} is still closed — ${gate.blockerName} has ${gate.required - gate.requiredDone} major ${gate.required - gate.requiredDone === 1 ? 'invention' : 'inventions'} to find (${gate.requiredDone} / ${gate.required}).`
    : early
    ? early.reserved ? early.message : `Its time has not come: it opens when your world reaches ${early.opensAt.toFixed(3)} on the Kardashev scale (now ${early.now.toFixed(3)}).`
    : tier && !tier.open
    ? `Opens with the ${tier.name} stage.`
    : d === 0 ? 'Within reach — you already hold what it takes.'
    : d === 1 ? 'Close — one piece is still missing.'
    : Number.isFinite(d) ? `Further off — ${d} pieces are still missing.`
    : 'Further off — keep working and combining what you hold.';
  return (
    <div className="exh-body">
      <section className="sec">
        <h3>Not yet discovered</h3>
        <p className="lead">Somewhere in {eraName}. What it is — and how to make it — stays closed until you find it.</p>
        <p className="mono" style={{ color: 'var(--bone-3)' }}>{status}</p>
        {gate && <p className="mono" style={{ color: 'var(--bone-4)', marginTop: 6 }}>{LOCK_MESSAGE}</p>}
      </section>
      {!node.state && (
      <section className="sec">
        <h3>Position</h3>
        <div className="evline">
          <span className="mono" style={{ color: 'var(--bone-4)', flex: 'none' }}>ROUTES</span>
          <span>{node.rec.length === 1 ? 'One way in' : `${node.rec.length} different ways in`}</span>
        </div>
        <div className="evline">
          <span className="mono" style={{ color: 'var(--bone-4)', flex: 'none' }}>DEPTH</span>
          <span>{node.depth} {node.depth === 1 ? 'step' : 'steps'} from a bare stone</span>
        </div>
      </section>
      )}
    </div>
  );
}

/** what the world news told about it, and the ways to its animals and planets: loaded with the first page opened */
const ItemStories = dynamic(() => import('./news/ItemStories').then(m => m.ItemStories), { ssr: false });

/** Steps of the way back that are drawn; a longer one says how many come before. */
const CHAIN_SHOWN = 200;

export function ExhibitPanel({
  engine, node, open, onOpen, onClose, onEarth,
}: {
  engine: Engine;
  node: Discovery | null;
  /** The drawer (a bottom sheet on a phone) is showing. It starts closed and
   *  takes no room until the player asks for it. */
  open: boolean;
  onOpen: (id: string) => void;
  onClose: () => void;
  /** the way into the Earth tab, once the player has it */
  onEarth?: () => void;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // when the drawer opens, or shows a different entry, start at the top with
  // focus on its close button — keyboard users land inside what just opened
  const nodeId = node?.id;
  useEffect(() => {
    if (!open) return;
    if (panelRef.current) panelRef.current.scrollTop = 0;
    closeRef.current?.focus({ preventScroll: true });
  }, [open, nodeId]);

  /* the optional layer hears that this exhibit was opened ("inspect") and, if it stays open a few moments, studied */
  useEffect(() => {
    if (!open || !nodeId) return;
    const n = engine.get(nodeId); if (!n) return;
    const owned = engine.holds(nodeId);
    retentionBus.emit({ t: 'inspect', id: nodeId, owned, era: n.era });
    if (!owned) return;
    const t = window.setTimeout(() => retentionBus.emit({ t: 'study', id: nodeId }), 6000);
    return () => window.clearTimeout(t);
  }, [open, nodeId, engine]);

  // said on <html>, not found by the style sheet looking inside: a selector that looks inside the page is paid for on every change
  useEffect(() => { document.documentElement.classList.toggle('panel-open', open); return () => document.documentElement.classList.remove('panel-open'); }, [open]);

  /* the crew may dive into the 3D drawing of an item you hold while it is on show (components/characters/DiveLayer) */
  const diveName = open && node && engine.holds(node.id) ? node.n : null;
  useEffect(() => {
    diveStore.setInspect(diveName && nodeId ? { id: nodeId, name: diveName } : null);
    return () => diveStore.setInspect(null);
  }, [diveName, nodeId]);

  if (!node) {
    return (
      <aside id="panel" ref={panelRef} className={cn(open && 'open')} aria-label="Exhibit" aria-hidden={!open} inert={!open}>
        <div className="pan-empty">
          <div style={{ width: 52, height: 52, margin: '0 auto 16px', opacity: 0.4 }}>
            <Glyph node={{ id: 'stone', vis: 'cobble', cat: 'material' }} />
          </div>
        </div>
      </aside>
    );
  }

  const known = engine.holds(node.id);
  /* a worked material has no catalogue number, routes, sources or depth: those sections are for discoveries */
  const worked = !!node.state;
  const eraName = engine.db.eras.find(e => e.id === node.era)?.name ?? node.era;
  const recipes = engine.availableRecipes(node.id);
  const foundRoutes = recipes.filter(r => r.found);
  const openRoutes = recipes.length - foundRoutes.length;
  const paths = routePaths(engine, node);
  const uses = engine.usesOf(node.id);
  const usesFound = uses.filter(u => engine.holds(u)).slice(0, 16);
  const usesOpen = uses.filter(u => !engine.holds(u)).length;

  // subject-level sources first, general references after — and say so when
  // there is nothing but general references
  const refs = node.src
    .filter(sid => sid !== 'source_required')
    .map(sid => engine.db.sources[sid])
    .filter((s): s is Source => !!s);
  const topic = refs.filter(s => s.scope !== 'general');
  const general = refs.filter(s => s.scope === 'general');
  const sourceRequired = node.src.includes('source_required');
  // a source id the database cannot resolve is said so, never silently dropped
  const unavailable = node.src.filter(sid => sid !== 'source_required' && !engine.db.sources[sid]).length;

  return (
    <aside id="panel" ref={panelRef} className={cn(open && 'open')} aria-label="Exhibit" aria-hidden={!open} inert={!open}
      role="dialog" aria-modal="false">
      <div className="panel-grab" aria-hidden="true" onClick={onClose} />
      <button ref={closeRef} className="panel-close" aria-label="Close exhibit" onClick={onClose}>
        <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M1 1l10 10M11 1L1 11" />
        </svg>
      </button>

      <div className="exh-head">
        <div className="exh-plate mono">
          <span>{worked ? 'WORKED MATERIAL' : `NO. ${String(node.no).padStart(3, '0')}`}</span>
          <span>{eraName}</span>
        </div>
        <ExhibitArt node={node} known={known} />
        {known && node.visualArchetype && (
          <Reconstruction3D itemId={node.id} archetype={node.visualArchetype}
            family={String(node.physicalProperties?.family ?? 'stone')} name={node.n} tint={node.visualTint} />
        )}
        <h2 className="exh-name">{known ? node.n : 'Undiscovered'}</h2>
        <div className="exh-meta mono">
          {known ? (
            <>
              {node.date && <><span>{node.date}</span><span className="sep">·</span></>}
              <span>{node.cat}</span><span className="sep">·</span>
              <span className="rarity-tag"><i className={`dot r-${node.rar}`} />{RARITY_LABEL[node.rar]}</span>
            </>
          ) : (
            <span style={{ color: 'var(--ochre)' }}>Not found yet</span>
          )}
        </div>
      </div>

      {!known ? <Closed key={node.id} engine={engine} node={node} /> : (

      <div className="exh-body" key={node.id}>
        <section className="sec">
          <h3>Discovery</h3>
          <p className="lead">{node.l1}</p>
          <ShareButton node={node} engine={engine} />
          {!node.primitive && !node.state && <button type="button" className="chip" onClick={() => hubUi.share(node.id)}>Share card</button>}
        </section>

        {(() => {
          const m = engine.world.get(node.id);
          if (!m) return null;
          const certainty = { firm: null, regional: 'Region-level origin', debated: 'Origin debated', multiple: 'Several early centres', unknown: 'Origin unknown', guess: null }[m.certainty];
          return (
            <section className="sec sec-world">
              <h3>Where it began</h3>
              <p className="lead">{m.region}{m.civ ? ` · ${m.civ}` : ''} · {m.period}</p>
              <p>{m.fact}</p>
              {m.more && <p className="alt-note mono" style={{ marginTop: 8 }}>{m.more}</p>}
              {certainty && <p className="alt-note mono" style={{ marginTop: 8 }}>{certainty}{m.certainty !== 'unknown' && '. The globe marks the region, not a single point.'}</p>}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button type="button" className="chip" onClick={() => requestReplay(node.id)}>Watch on the globe</button>
              </div>
            </section>
          );
        })()}

        {open && <ItemStories engine={engine} id={node.id} onEarth={onEarth} />}

        <ResilienceSection engine={engine} node={node} />

        <section className="sec">
          <h3>What it&rsquo;s like</h3>
          {(() => {
            const { ph, reveals } = revealedPhysics(engine, node);
            return (
              <>
                <p className="mono" style={{ color: 'var(--bone-4)' }}>{MATERIAL_WORD[ph.materialClass]}</p>
                <div className="reqrow" style={{ flexWrap: 'wrap' }}>
                  {reveals.map(r => (
                    <span key={r.id} className="chip">
                      {r.word}
                    </span>
                  ))}
                  {reveals.length === 0 && <span className="chip" style={{ opacity: 0.45 }}>???</span>}
                </div>
                <p className="alt-note mono" style={{ marginTop: 8 }}>
                  {usesFound.length} known {usesFound.length === 1 ? 'reaction' : 'reactions'}
                  {usesOpen > 0 && ` · ${usesOpen} more not yet found`}
                </p>
              </>
            );
          })()}
        </section>

        {(!worked || node.l2 !== node.l1 || node.caution) && (
        <section className="sec">
          <h3>Why it matters</h3>
          <p>{node.l2}</p>
          {node.caution && (
            <div className="caution">
              <span className="tag mono">Careful here</span>
              <p>{node.caution}</p>
            </div>
          )}
        </section>

        )}

        {!worked && <>
        <section className="sec">
          <h3>How we know</h3>
          <p>{node.l3}</p>
          <div className="evline">
            <span className="mono" style={{ color: 'var(--bone-4)', flex: 'none' }}>EVIDENCE</span>
            <span>{node.ev}</span>
          </div>
        </section>

        <section className="sec">
          <h3>Sources</h3>
          {sourceRequired && (
            <div className="src src-req">
              <span className="src-o mono">Source required</span>
              <span className="src-t">
                No subject-level source has been verified for this entry yet.
                {general.length > 0 && ' The references below are general background, not evidence for these specific claims.'}
              </span>
            </div>
          )}
          {topic.map(s => <SourceLink key={s.url} s={s} />)}
          {general.map(s => <SourceLink key={s.url} s={s} />)}
          {unavailable > 0 && (
            <div className="src src-req">
              <span className="src-o mono">Source unavailable</span>
              <span className="src-t">
                {unavailable === 1 ? 'One cited source' : `${unavailable} cited sources`} could not be loaded from the archive.
              </span>
            </div>
          )}
          {refs.length === 0 && !sourceRequired && unavailable === 0 && <p>—</p>}
          {open && <FootNote />}
        </section>

        <section className="sec sec-routes">
          <h3>Routes here{recipes.length > 1 ? ` · ${foundRoutes.length} of ${recipes.length} walked` : ''}</h3>
          {recipes.length === 0 ? (
            <p>Nothing. This is where you start.</p>
          ) : (
            paths.map(p => (
              <div className={cn('path', !p.found && 'closed')} key={`${p.items.map(i => i.id).join('+')}${p.action ? `:${p.action}` : ''}`}>
                <div className="path-h mono">
                  <span>PATH {String(p.index).padStart(2, '0')}</span>
                  <span>{p.found ? 'walked' : 'not yet walked'}</span>
                </div>
                <div className="reqrow">
                  {p.items.map((it, k) => (
                    <span key={`${it.id}:${k}`} style={{ display: 'contents' }}>
                      {k > 0 && <span className="plus">+</span>}
                      <Pill node={it} engine={engine} onOpen={onOpen} />
                    </span>
                  ))}
                  {p.action && <span className="plus mono">→ {p.action}</span>}
                </div>
                {p.found && p.chain.length > 0 && (
                  <details className="path-chain">
                    <summary className="mono">Trace it back · {p.chain.length} {p.chain.length === 1 ? 'step' : 'steps'}</summary>
                    <ol>
                      {p.chain.length > CHAIN_SHOWN && <li className="mono">{p.chain.length - CHAIN_SHOWN} earlier steps</li>}
                      {p.chain.slice(-CHAIN_SHOWN).map((c, i) => (
                        <li key={c.id} style={{ ['--i' as string]: i }}>
                          <button onClick={() => onOpen(c.id)}>
                            <Glyph node={c} locked={!engine.holds(c.id)} />
                            <span>{engine.holds(c.id) ? c.n : 'Undiscovered'}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </div>
            ))
          )}
          {recipes.length > 0 && foundRoutes.length === 0 && (
            <p className="alt-note mono">Found before routes were recorded — make it again to log a route.</p>
          )}
          {openRoutes > 0 && (
            <p className="alt-note mono">
              {openRoutes === 1 ? 'One more way to get here.' : `${openRoutes} more ways to get here.`} Find them.
            </p>
          )}
          <p className="alt-note" style={{ textTransform: 'none', letterSpacing: 0 }}>
            Recipes are a game&rsquo;s shorthand for how ideas connect — not a claim about how,
            where or in what order anything was first made.
          </p>
        </section>

        </>}

        {uses.length > 0 && (
          <section className="sec">
            <h3>What it led to</h3>
            <div className="reqrow">
              {usesFound.map(uid => <Pill key={uid} node={engine.get(uid)} engine={engine} onOpen={onOpen} />)}
            </div>
            {usesOpen > 0 && (
              <p className="alt-note mono">
                {usesFound.length ? '+ ' : ''}{usesOpen} {usesOpen === 1 ? 'thing' : 'things'} you have not found yet
              </p>
            )}
          </section>
        )}

        <section className="sec">
          <h3>Position</h3>
          {worked ? <p>A material of the bench, not a discovery.</p> : <>
          <div className="evline">
            <span className="mono" style={{ color: 'var(--bone-4)', flex: 'none' }}>DEPTH</span>
            <span>{node.depth} {node.depth === 1 ? 'step' : 'steps'} from a bare stone</span>
          </div>
          {node.need > 1 && <div className="evline">
            <span className="mono" style={{ color: 'var(--bone-4)', flex: 'none' }}>CHAIN</span>
            <span>at least {node.need} distinct discoveries stand behind it</span>
          </div>}
          </>}
          {engine.foundAt(node.id) && (
            <div className="evline">
              <span className="mono" style={{ color: 'var(--bone-4)', flex: 'none' }}>FOUND</span>
              <span>{new Date(engine.foundAt(node.id)!).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
          )}
        </section>
      </div>
      )}
    </aside>
  );
}
