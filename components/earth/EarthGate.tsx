'use client';

import { PlayGate } from '../PlayGate';

const loadEarth = () => import('./EarthPage').then(m => m.EarthPage);

export function EarthGate() {
  return <PlayGate load={loadEarth} />;
}
