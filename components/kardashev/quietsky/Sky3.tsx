'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GalaxyView } from '@/components/galaxy/GalaxyView';
import type { GalaxyHandle } from '@/components/galaxy/engine';
import { Plays, type Play } from './plays';
import { Sky } from './Sky';
import css from './Quiet.module.css';

/* The real galaxy as the stage: components/galaxy with the plays of plays.ts among its stars. Where it cannot be drawn, the flat one of Sky.tsx takes over. */
const nothing = () => undefined;
export function Sky3({ play, knob, onSay, onTouch, className }: { play: Play; knob: number; /** kept from the first time on: a state's setter */ onSay: (s: string) => void; /** a place among the stars was pressed */ onTouch?: () => void; className?: string }) {
  const [flat, setFlat] = useState(false), [tags, setTags] = useState<readonly { id: string; x: number; y: number }[]>([]), [ready, setReady] = useState(false), h = useRef<GalaxyHandle | null>(null), near = useRef<boolean | null>(null);
  const [guest] = useState(() => { let was = ''; return new Plays({ say: onSay, tags: t => { const k = t.map(q => `${q.id}${q.x.toFixed(0)},${q.y.toFixed(0)}`).join('|'); if (k !== was) { was = k; setTags(t); } } }); }), voice = play.kind === 'voice';
  useEffect(() => { guest.set(play, knob); }, [guest, play, knob]);
  useEffect(() => { if (!ready || !h.current || near.current === voice) return; near.current = voice; if (voice) h.current.from(640, 0.5); else h.current.from(112000, 0.95); }, [ready, voice]);
  const opts = useMemo(() => ({ k: 1, lights: 0.5, bare: true, guest }), [guest]);
  if (flat) return <Sky play={play} className={className} />;
  return (
    <div className={`${className ?? ''} ${css.real}`} data-testid="quiet-galaxy" data-ready={ready || undefined} onClick={onTouch}>
      <GalaxyView {...opts} shown playing={false} onHandle={x => { h.current = x; if (x) { x.enter({ az: 0.6, el: 0.9 }); x.from(voice ? 640 : 112000, voice ? 0.5 : 0.95, true); near.current = voice; setReady(true); } }} onFail={() => setFlat(true)} onPlayPress={nothing} onHome={nothing} />
      <div className={css.marks} aria-hidden="true">{tags.map(t => <b key={t.id} style={{ transform: `translate3d(${t.x.toFixed(1)}px,${t.y.toFixed(1)}px,0)` }}>{t.id}</b>)}</div>
    </div>);
}
