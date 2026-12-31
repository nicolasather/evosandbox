'use client';

import { useEffect } from 'react';
import { PlayGate } from './PlayGate';
import { bringAll } from './scale/files';

const loadGame = () => import('./Game').then(m => m.Game);

/* APP ROOT — fetches the game data, then mounts the game (components/Game.tsx). What the Scale needs comes in the background from the first moment. */
export function AppRoot() {
  useEffect(() => { const t = window.setTimeout(bringAll, 1500); return () => window.clearTimeout(t); }, []);
  return <PlayGate load={loadGame} />;
}
