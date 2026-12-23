'use client';

import { useState } from 'react';
import type { Engine } from '@/lib/engine';
import type { ViewId } from '@/lib/types';
import { MuseumGallery } from '../MuseumGallery';
import { MuseumSignal, useMuseumSync } from './MuseumSignal';

/** Everything the Museum needs inside the game, in one place: its sync with history, its gallery and the line that announces a new one.
 *  Mounted only while the Museum is switched on (lib/unlocks/registry.ts, SWITCHED_OFF). */
export function MuseumLayer({ engine, version, view, entered, busy, onOpen, onVisit }: {
  engine: Engine; version: number; view: ViewId; entered: boolean; busy: boolean;
  onOpen: (id: string) => void; onVisit: () => void;
}) {
  useMuseumSync(engine, version, entered);
  /** Once opened, it stays mounted so returning to it is instant. */
  const [mounted, setMounted] = useState(false);
  if (view === 'museum' && !mounted) setMounted(true);
  return (
    <>
      {(view === 'museum' || mounted) && <MuseumGallery engine={engine} version={version} active={view === 'museum'} onOpen={onOpen} blocked={false} />}
      <MuseumSignal onVisit={onVisit} suppressed={!entered || view === 'museum' || busy} />
    </>
  );
}
