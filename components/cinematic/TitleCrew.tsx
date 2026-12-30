'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { CharacterRig } from '../characters/CharacterRig';
import { startSprings } from '@/lib/characters/physics';
import { crewStore } from '@/lib/characters/store';
import { CHARACTER_IDS, type CharacterId } from '@/lib/characters/types';
import { headTurn, type Turn } from '@/lib/intro/headTurn';
import { prefersReducedMotion } from '@/lib/perf';
import { sound } from '@/lib/sound';

/* ============================================================================
   THE CREW ON THE TITLE — whoever the player has met so far lives in the words
   GET HERE and follows the pointer with its head and its eye. Orra floats in
   the bowl of the G, Vex sits on the bar of the H with his legs hanging down,
   Kip has the top of the last E. A press makes one jump. They are gone the
   moment the film begins (the title folds away).

   They stand in the light of the picture behind them (#crew-dawn): less
   colour, the day coming from below on the right along their edges, and their
   shadow on the letter they belong to.

   Same creatures as on the bench (CharacterRig), same springs; only the head,
   the eye and the hanging legs are posed here, once per picture, in one loop.
   ========================================================================== */

/** degrees a leg swings below the edge, and how fast */
const SWING: Partial<Record<CharacterId, [deg: number, hz: number]>> = { kip: [3, 0.35], vex: [15, 0.62] };
const HOPS: Partial<Record<CharacterId, [number, number]>> = { vex: [5200, 6400], kip: [15000, 12000] };

function hop(el: HTMLElement, who: CharacterId) {
  if (typeof el.animate !== 'function') return;
  const up = who === 'orra' ? 16 : who === 'vex' ? 46 : 26;
  el.animate([
    { transform: 'none', easing: 'cubic-bezier(.4,0,.6,1)' },
    { transform: 'translateY(4%) scale(1.09,.86)', offset: 0.18, easing: 'cubic-bezier(.15,.7,.4,1)' },
    { transform: `translateY(-${up}%) scale(.95,1.07) rotate(${who === 'vex' ? 7 : 0}deg)`, offset: 0.48, easing: 'cubic-bezier(.6,0,.85,.4)' },
    { transform: 'translateY(2%) scale(1.1,.88)', offset: 0.8, easing: 'ease-out' },
    { transform: 'none' },
  ], { duration: who === 'orra' ? 1100 : 760 });
}

export function TitleCrew() {
  const save = useSyncExternalStore(crewStore.subscribe, crewStore.get, crewStore.getServer);
  const ids = CHARACTER_IDS.filter(id => save.unlocked[id] !== undefined), key = ids.join();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current; if (!el || !key) return;
    const seats = [...el.querySelectorAll<HTMLElement>('[data-seat]')].map(seat => {
      const rig = seat.querySelector<HTMLElement>('.crew-rig')!, who = seat.dataset.seat as CharacterId;
      return { seat, who, head: rig.querySelector<SVGGElement>('[data-joint="head"]'), eye: rig.querySelector<SVGGElement>('[data-joint="eye"]'), body: rig.querySelector<SVGGElement>('[data-joint="body"]'), legs: [...rig.querySelectorAll<SVGGElement>('[data-bones]')], jump: seat.firstElementChild as HTMLElement, at: { x: 0, y: 0 } as Turn, next: HOPS[who] ? performance.now() + HOPS[who][0] * (0.6 + Math.random() * 0.4) : Infinity, blink: performance.now() + 1500 + Math.random() * 3000 };
    });
    const still = prefersReducedMotion(); let mouse: { x: number; y: number } | null = null, raf = 0, last = performance.now();
    const pose = (now: number, dt: number) => {
      const boxes = seats.map(s => s.seat.getBoundingClientRect());
      seats.forEach((s, i) => {
        const r = boxes[i], to = mouse ? headTurn(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height * 0.4)) : { x: 0.25 * Math.sin(now / 2100 + i * 2), y: 0.1 * Math.sin(now / 1700 + i) };
        const k = still ? 1 : 1 - Math.exp(-dt * (s.who === 'vex' ? 15 : s.who === 'kip' ? 9 : 6)); s.at.x += (to.x - s.at.x) * k; s.at.y += (to.y - s.at.y) * k;
        const { x, y } = s.at, f = (n: number) => n.toFixed(2), near = s.who === 'kip';
        // a head that turns gets narrower, slides to that side and leans into it
        if (s.head) s.head.style.transform = `translate(${f(x * (near ? 8.5 : 4.2))}px,${f(y * (near ? 5 : 3.4))}px) rotate(${f(x * (near ? 5 : 11))}deg) skewY(${f(x * -5)}deg) scaleX(${f(1 - Math.abs(x) * 0.13)})`;
        const shut = now > s.blink && now < s.blink + 130; if (now > s.blink + 130) s.blink = now + 2200 + Math.random() * 4200;
        if (s.eye) s.eye.style.transform = `translate(${f(x * 2.6)}px,${f(y * 2.2)}px) scaleY(${shut && !still ? 0.12 : 1})`;
        if (s.body) s.body.style.transform = `rotate(${f(x * (near ? 6 : 3.5))}deg)`;
        const w = SWING[s.who]; if (w && !still) s.legs.forEach((l, j) => { const c = l.getBBox(), a = w[0] * Math.sin((now / 1000) * w[1] * 6.283 + j * 2.1); l.style.transformBox = 'view-box'; l.style.transformOrigin = `${j % 2 ? c.x + 3 : c.x + c.width - 3}px ${c.y + 4}px`; l.style.transform = `rotate(${f(a)}deg)`; });
        if (!still && now > s.next) { const h = HOPS[s.who]!; s.next = now + h[0] + Math.random() * h[1]; hop(s.jump, s.who); }
      });
    };
    const frame = (now: number) => { raf = requestAnimationFrame(frame); if (document.hidden) { last = now; return; } const dt = Math.min(0.05, (now - last) / 1000); last = now; pose(now, dt); };
    const move = (e: PointerEvent) => { mouse = { x: e.clientX, y: e.clientY }; if (still) pose(0, 1); };
    const out = () => { mouse = null; };
    window.addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', out);
    const springs = still ? () => {} : startSprings(() => [...el.querySelectorAll('.crew-rig')]);
    if (still) pose(0, 1); else raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); springs(); window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out); };
  }, [key]);

  if (!ids.length) return null;
  return (
    <div ref={box} className="title-crew" data-with={ids.join(' ')} aria-hidden="true" data-testid="title-crew">
      <svg width="0" height="0" className="crew-light"><filter id="crew-dawn" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="saturate" values=".62" result="grey" />
        <feComponentTransfer in="grey" result="dusk"><feFuncR type="linear" slope=".74" intercept="-.02" /><feFuncG type="linear" slope=".73" intercept="-.015" /><feFuncB type="linear" slope=".8" /></feComponentTransfer>
        <feOffset in="SourceAlpha" dx="-1.6" dy="-2.2" result="up" /><feComposite in="SourceAlpha" in2="up" operator="out" result="low" /><feGaussianBlur in="low" stdDeviation=".7" result="soft" /><feFlood floodColor="#ffb878" floodOpacity=".95" /><feComposite in2="soft" operator="in" /><feComposite in2="SourceAlpha" operator="in" result="day" />
        <feOffset in="SourceAlpha" dx="1.2" dy="1.6" result="down" /><feComposite in="SourceAlpha" in2="down" operator="out" result="high" /><feGaussianBlur in="high" stdDeviation=".6" result="thin" /><feFlood floodColor="#9fc0ff" floodOpacity=".38" /><feComposite in2="thin" operator="in" /><feComposite in2="SourceAlpha" operator="in" result="night" />
        <feMerge><feMergeNode in="dusk" /><feMergeNode in="night" /><feMergeNode in="day" /></feMerge>
      </filter></svg>
      {ids.map(id => (
        <div key={id} className="title-seat" data-seat={id} onPointerDown={e => { sound.unlock(); sound.sfx('select'); hop(e.currentTarget.firstElementChild as HTMLElement, id); }}>
          <div className="title-jump"><CharacterRig id={id} size={100} /></div>
        </div>
      ))}
    </div>
  );
}
