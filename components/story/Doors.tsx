'use client';

import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { doors } from '@/lib/story/doors';
import { storyFree } from '@/lib/story/free';
import { GAMES } from '@/lib/story/games/list';
import { stageUi, useAct } from '@/lib/story/live';
import s from './story.module.css';

/** the small games of the view that is open, in its corner */
export function Doors({ finds }: { finds: number }) {
  const ids = useSyncExternalStore(doors.subscribe, doors.get, doors.server), act = useAct(), free = storyFree(), open = GAMES.filter(g => ids.includes(g.id) && (free || finds >= g.from));
  if (act || !open.length) return null;
  return createPortal(<nav className={s.doors} aria-label="Games" data-at={ids[0]}>{open.map(g => <button key={g.id} type="button" aria-label={`Play ${g.n}`} title={g.n} onClick={() => stageUi.open({ k: 'game', id: g.id })}><svg viewBox="0 0 48 48" aria-hidden="true"><path d={g.d} /></svg></button>)}</nav>, document.body);
}
