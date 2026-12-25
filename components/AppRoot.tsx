'use client';

import { PlayGate } from './PlayGate';

const loadGame = () => import('./Game').then(m => m.Game);

/* APP ROOT — fetches the game data, then mounts the game (components/Game.tsx). */
export function AppRoot() {
  return <PlayGate load={loadGame} />;
}
