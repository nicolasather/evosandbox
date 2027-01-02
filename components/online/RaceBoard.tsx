'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Glyph } from '../Glyph';
import { InventoryRail } from '../InventoryRail';
import { Workbench } from '../Workbench';
import { benchReturnItems, benchSpawn } from '@/lib/craft/bus';
import { BENCH_KEEP, type RaceClient } from '@/lib/online/race';
import { raceEngine } from '@/lib/online/engine';
import { SHELF } from '@/lib/online/ladder';
import type { StageId, Stages } from '@/lib/sandbox/stages';
import type { CombineResult, Db } from '@/lib/types';

/* THE RACE BENCH — the merge tab's own workbench and inventory, on the race's own game (lib/online/engine.ts).
   It takes the place of the solo workspace on screen, ids and all, so every rule of its look applies unchanged. */

const TOOLS: Stages = new Set<StageId>(['undo', 'volume']);
const GROUND = { key: BENCH_KEEP, area: () => window.sessionStorage };
const CARD_MS = 2200;

type Made = Extract<CombineResult, { status: 'new' | 'known' }> & { key: number; closer: boolean; out: string | null };

export function RaceBoard({ db, race, have, next, hinted, hud }: { db: Db; race: Pick<RaceClient, 'combine'> & { state: { have: readonly string[] } }; /** what is on the shelf */ have: readonly string[]; /** what goes when there is no room left */ next: string | null; /** the pieces of the hint that can be followed now */ hinted: readonly string[]; hud: ReactNode }) {
  const [engine] = useState(() => raceEngine(db, race.state.have));
  useSyncExternalStore(engine.subscribe, engine.getVersion, engine.getVersion);
  // the race says what is on the shelf: what went from it leaves the bench too
  useEffect(() => { const gone = engine.hold(have); if (gone.length) benchReturnItems(gone); }, [engine, have]);
  const [made, setMade] = useState<Made | null>(null);
  const [latest, setLatest] = useState<string | null>(null);
  const seq = useRef(0);
  useEffect(() => {
    if (!made) return;
    const t = window.setTimeout(() => setMade(null), CARD_MS);
    return () => window.clearTimeout(t);
  }, [made]);

  const combine = useCallback((ids: string[], opts?: { player?: boolean }) => {
    const res = engine.combineMany(ids, opts);
    if (res.status === 'new' || res.status === 'known') {
      const step = res.status === 'new' ? race.combine(...ids) : null;
      if (step) setLatest(step.id);
      setMade({ ...res, key: ++seq.current, closer: !!step?.closer, out: step?.out ?? null });
    }
    return res;
  }, [engine, race]);
  const clear = useCallback(() => setMade(null), []);
  const nothing = useCallback(() => {}, []);

  return (
    <section className="view on" id="v-work" aria-label="Race bench">
      <div id="bench">
        <div id="bench-stage" data-wb="" data-win={made ? '' : undefined}>
          {hud}
          <Workbench engine={engine} active onCombine={combine} onBegin={clear} onInspect={nothing} stages={TOOLS} guest={GROUND} />
          <div id="outcome" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              {made && (
                <motion.div key={made.key} className="oc oc-win" role="status" data-closer={made.closer || undefined}
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                  <div className="oc-art"><Glyph node={made.node} /></div>
                  <div className="oc-text">
                    <span className="oc-tag mono">{made.closer ? 'One step closer' : made.status === 'new' ? 'New, but not a step closer' : 'You have it already'}</span>
                    <span className="oc-name">{made.node.n}</span>
                    {made.out && <span className="oc-route mono">{engine.get(made.out)?.n} is gone</span>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <InventoryRail engine={engine} slotA={null} slotB={null} cap={SHELF} goes={next} order={have} latest={latest} highlightIds={hinted} stages={TOOLS} onPick={id => { benchSpawn(id, { tap: true }); }}
        onDrop={nothing} onBenchDrop={(id, x, y) => { benchSpawn(id, { clientX: x, clientY: y }); }} onContextMenu={nothing} onInspect={nothing} />
    </section>
  );
}
