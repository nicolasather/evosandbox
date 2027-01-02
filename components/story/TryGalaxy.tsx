'use client';

import { useState } from 'react';
import { GalaxyView } from '@/components/galaxy/GalaxyView';
import type { GalaxyHandle } from '@/components/galaxy/engine';
import { newEye } from '@/lib/story/eye';
import { StoryMarks } from './space/Marks';
import s from './games.module.css';

/* The galaxy of the Earth tab with the three signals in it, on the page where things are tried. */
const nothing = () => undefined;
export function TryGalaxy({ finds, clues, onClose }: { finds: number; clues: number; onClose: () => void }) {
  const [eye] = useState(newEye), [stars, setStars] = useState<GalaxyHandle | null>(null), [lost, setLost] = useState(false);
  return (
    <div className={s.stars3}>
      {lost ? <p role="alert">The stars could not be drawn just now.</p> : <GalaxyView k={0.06} lights={0} shown playing={false} guest={eye.guest} onFail={() => setLost(true)} onPlayPress={nothing} onHome={onClose} onHandle={h => { setStars(h); h?.enter({ az: 0.6, el: 0.5, far: true }); }}>
        <StoryMarks eye={eye} finds={finds} clues={clues} scale={0.06} onOpen={() => stars?.hold(true)} onClose={() => stars?.hold(false)} />
      </GalaxyView>}
      <button type="button" className={s.leave} onClick={onClose}>Leave</button>
    </div>
  );
}
