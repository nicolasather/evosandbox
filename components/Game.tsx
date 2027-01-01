'use client';

import { useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { ClickCooldown } from './ClickCooldown';
import { Sandbox } from './Sandbox';
import { IntroVisitProvider } from './cinematic/IntroVisit';
import { CharacterStage } from './characters/CharacterStage';
import { onlineStage } from '@/lib/online/stage';

/* ============================================================================
   GAME — the site is a Merging-only game: it mounts the Sandbox (Merging)
   directly. The other game modes live in https://github.com/nicolasather/other9modes
   (see CLAUDE.md, "Kiến trúc hai repo"). Loaded by components/AppRoot.tsx once
   the game data is here.
   ========================================================================== */

/* Developer Beta console. NEXT_PUBLIC_* values are inlined at build time, so in a production build the
   test below is the literal `false`, the lazy import is dead code and the console's chunk is never
   emitted or requested. The condition is written inline (a literal test is folded; one hidden behind a
   const is not) and uses next/dynamic with ssr:false (it also carries the console's CSS, which React.lazy does not). The console additionally refuses
   to act until the server answers OK. */
const DevConsole = (process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS === 'true' && process.env.NEXT_PUBLIC_DEPLOY_ENV !== 'production') ? dynamic(() => import('./dev/DevConsole'), { ssr: false }) : null;

export function Game() {
  /* The "which openings have played" record lives above the game, so it starts empty again on a fresh page load (a new visit). */
  /* nobody walks about on the Online tab */
  const online = useSyncExternalStore(onlineStage.subscribe, onlineStage.get, onlineStage.server);
  return (
    <IntroVisitProvider>
      <ClickCooldown />
      <Sandbox />
      <CharacterStage mode="main-evolution" gate={online} />
      {DevConsole && <DevConsole mode="main-evolution" />}
    </IntroVisitProvider>
  );
}
