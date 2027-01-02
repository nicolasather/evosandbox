'use client';

import { PlayGate } from '../PlayGate';

const load = () => import('./TryGames').then(m => m.TryGames);
export const TryGate = () => <PlayGate load={load} />;
