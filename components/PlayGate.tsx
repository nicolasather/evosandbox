'use client';

import { useEffect, useState, useSyncExternalStore, type ComponentType } from 'react';
import { loadPlayData, loadProgress, watchLoad } from '@/lib/play/load';
import { SaveAlert } from './SaveAlert';

const NOTHING = { got: 0, all: 0 };
/** How far the download is. It happens once: after that the browser keeps the files until the game's data changes. */
function Waiting() {
  const { got, all } = useSyncExternalStore(watchLoad, loadProgress, () => NOTHING);
  const share = all ? Math.min(1, got / all) : 0, mb = (n: number) => (n / 1e6).toFixed(1);
  return (
    <>
      <p role="status" style={{ margin: 0, opacity: 0.7 }}>{all && share === 1 ? 'Laying out the world…' : 'Gathering the materials…'}</p>
      <div role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} style={{ width: 'min(260px, 70vw)', height: 3, background: 'rgba(232,226,214,.16)' }}>
        <div style={{ width: `${share * 100}%`, height: '100%', background: '#c79a4b', transition: 'width .2s linear' }} />
      </div>
      <p style={{ margin: 0, fontSize: 12, opacity: 0.5, fontVariantNumeric: 'tabular-nums' }}>{all ? `${mb(got)} of ${mb(all)} MB, only the first time` : '\u00a0'}</p>
    </>
  );
}

/* Nothing that reads the game data is loaded until the data is here: `load` imports the screen only after lib/play/load.ts has
   filled the database, so module-level lookups see the whole of it. */
export function PlayGate({ load }: { load: () => Promise<ComponentType> }) {
  const [Screen, setScreen] = useState<ComponentType | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    loadPlayData().then(load).then(
      screen => { if (live) setScreen(() => screen); },
      e => { console.error(e); if (live) setFailed(true); },
    );
    return () => { live = false; };
  }, [load, attempt]);

  if (Screen) return <><Screen /><SaveAlert /></>;
  return (
    <main style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, background: '#121110', color: '#e8e2d6', textAlign: 'center', padding: 24 }} aria-busy={!failed}>
      <h1 style={{ fontSize: 22, letterSpacing: '.08em', margin: 0 }}>Evolution Sandbox</h1>
      {failed ? (
        <>
          <p role="alert" style={{ margin: 0 }}>The game data did not load. Check your connection and try again. Your progress is safe.</p>
          <button type="button" onClick={() => { setFailed(false); setAttempt(a => a + 1); }} style={{ padding: '8px 20px', border: '1px solid currentColor', borderRadius: 6, background: 'transparent', color: 'inherit', cursor: 'pointer' }}>Try again</button>
        </>
      ) : <Waiting />}
    </main>
  );
}
