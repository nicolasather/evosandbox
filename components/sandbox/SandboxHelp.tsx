'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { detectQuality, qualityPref, setQualityPref, subscribeQuality, type QualityPref } from '@/lib/perf';
import { SandboxIcon } from './SandboxIcons';

const LEVELS: readonly [QualityPref, string, string][] = [
  ['auto', 'Auto', 'The game looks at your device and turns things down by itself when it runs slowly.'],
  ['high', 'High', 'Everything: shadows, soft focus, the liveliest backgrounds.'],
  ['medium', 'Medium', 'Simpler shadows and fewer moving things.'],
  ['low', 'Low', 'A still, flat background and plain 3D views. For slow machines.'],
];

/** How much the game may ask of this device. Kept in this browser. */
function Graphics() {
  const pref = useSyncExternalStore(subscribeQuality, qualityPref, (): QualityPref => 'auto');
  const [, , says] = LEVELS.find(l => l[0] === pref)!;
  return (
    <>
      <h3 className="mono" id="sx-graphics">Graphics</h3>
      <div className="sx-help-voice" role="group" aria-labelledby="sx-graphics">
        {LEVELS.map(([id, label]) => <button key={id} type="button" className="chip" aria-pressed={pref === id} onClick={() => setQualityPref(id)}>{label}</button>)}
      </div>
      <p>{says}{pref === 'auto' && ` Now: ${detectQuality()}.`} Views that are open take it up the next time you open them.</p>
    </>
  );
}

/* The Help panel: the basics, written once, opened whenever the player asks.
   It names the controls and the parts of the Sandbox; it never lists recipes. */
export function SandboxHelp({ open, onClose, onReplayGuide }: {
  open: boolean;
  onClose: () => void;
  onReplayGuide: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) closeRef.current?.focus(); }, [open]);
  if (!open) return null;

  return (
    <div className="sx-help-scrim" onClick={onClose}>
      <section className="sx-help" role="dialog" aria-modal="true" aria-labelledby="sx-help-title"
        onClick={e => e.stopPropagation()}
        onKeyDown={e => { if (e.key === 'Escape') onClose(); }}>
        <header className="sx-help-head">
          <h2 id="sx-help-title" className="mono">Help</h2>
          <button ref={closeRef} type="button" className="chip" onClick={onClose}>Close</button>
        </header>

        <div className="sx-help-body">
          <h3 className="mono">Controls</h3>
          <ul>
            <li>Tap an item in the inventory to pick it up. Tap a second one to combine the pair.</li>
            <li>Drag an item onto the bench to put it down where you drop it.</li>
            <li>Press <kbd>i</kbd> on an item, or the <b>i</b> button beside it, to read about it.</li>
          </ul>

          <h3 className="mono">Combining</h3>
          <p>Two items on the bench can make something new. Most pairs make nothing: that is normal. When you have been stuck for a while, the game shows you one next step for three seconds. Point at it to keep it there; right-click to send it away.</p>

          <Graphics />

          <h3 className="mono">Places</h3>
          <ul className="sx-help-places">
            <li><SandboxIcon id="workspace" size={16} /> <b>Workspace</b>: where you experiment.</li>
            <li><SandboxIcon id="graph" size={16} /> <b>Graph</b>: how your discoveries connect.</li>
            <li><SandboxIcon id="archive" size={16} /> <b>Archive</b>: every discovery you have made, searchable.</li>
            <li><SandboxIcon id="timeline" size={16} /> <b>Timeline</b>: a road through history, with your discoveries beside it.</li>
            <li><SandboxIcon id="earth" size={16} /> <b>Earth</b>: your own planet. It grows with everything you make.</li>
          </ul>

          <div className="sx-help-foot">
            <button type="button" className="chip" onClick={() => { onClose(); onReplayGuide(); }}>
              <SandboxIcon id="replay" size={14} /> Replay the introduction
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
