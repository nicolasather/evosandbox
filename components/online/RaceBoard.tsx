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

type Made = Extract<CombineResult, { status: 'new' | 'known' }> & { key: number };

export function RaceBoard({ db, race, have, next, dusty, hud }: { db: Db; race: RaceClient; /** what is on the shelf */ have: readonly string[]; /** what goes when there is no room left */ next: string | null; /** seconds for which the shelf is still under dust */ dusty: number; hud: ReactNode }) {
  const [engine] = useState(() => raceEngine(db, race.state.have));
  useSyncExternalStore(engine.subscribe, engine.getVersion, engine.getVersion);
  // the race says what is on the shelf: what went from it leaves the bench too, what came out of a crate is there
  useEffect(() => { const gone = engine.hold(have); if (gone.length) benchReturnItems(gone); }, [engine, have]);
  const [made, setMade] = useState<Made | null>(null);
  const seq = useRef(0);
  useEffect(() => {
    if (!made) return;
    const t = window.setTimeout(() => setMade(null), CARD_MS);
    return () => window.clearTimeout(t);
  }, [made]);

  const combine = useCallback((ids: string[], opts?: { player?: boolean }) => {
    const res = engine.combineMany(ids, opts);
    if (res.status === 'new' || res.status === 'known') {
      if (res.status === 'new') race.combine(...ids);
      setMade({ ...res, key: ++seq.current });
    }
    return res;
  }, [engine, race]);
  const clear = useCallback(() => setMade(null), []);
  const nothing = useCallback(() => {}, []);

  return (
    <section className="view on" id="v-work" aria-label="Race bench" data-dusty={dusty > 0 || undefined}>
      <div id="bench">
        <div id="bench-stage">
          {hud}
          <Workbench engine={engine} active onCombine={combine} onBegin={clear} onInspect={nothing} stages={TOOLS} guest={GROUND} />
          <div id="outcome" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              {made && (
                <motion.div key={made.key} className="oc oc-win" role="status"
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                  <div className="oc-art"><Glyph node={made.node} /></div>
                  <div className="oc-text">
                    <span className="oc-tag mono">{made.status === 'new' ? 'New' : 'Already made'}</span>
                    <span className="oc-name">{made.node.n}</span>
                    <span className="oc-route mono">{(made.items ?? [made.a, made.b]).map(n => n.n).join(' + ')}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      {dusty > 0 && <p className="on-dusty" role="status">Dust! <b className="num">{dusty}</b></p>}
      <InventoryRail engine={engine} slotA={null} slotB={null} cap={SHELF} goes={next} stages={TOOLS} onPick={id => { benchSpawn(id); }}
        onDrop={nothing} onBenchDrop={(id, x, y) => { benchSpawn(id, { clientX: x, clientY: y }); }} onContextMenu={nothing} onInspect={nothing} />
    </section>
  );
}
