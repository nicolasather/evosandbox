'use client';
import { useEffect, useRef, useState } from 'react';
import { mountGalaxy } from './engine';
import './galaxy.css';

/* THE GALAXY (owner, 27/12/2026): the Milky Way at true size, opened from the Earth tab. It starts as it is today, with the player's own world on the
   scale; past 2 it shows one possible future, star after star taken, up to 3. The picture and the words that change are in engine.js, the scale in
   lib/galaxy/scale, the stars in public/galaxy. It reads nothing of the game but the three numbers it is given. */

export function GalaxyView({ k, year, lights, onClose }: { k: number; year: string; lights: number; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose), [failed, setFailed] = useState(false), first = useRef({ k, year, lights });
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const el = box.current; if (!el) return; let stop: (() => void) | undefined;
    el.focus({ preventScroll: true });
    try { stop = mountGalaxy(el, { ...first.current, onClose: () => close.current(), test: window.location.hash === '#galaxy-test' }); } catch (e) { console.error(e); queueMicrotask(() => setFailed(true)); }
    return () => stop?.();
  }, []);
  return (
    <div ref={box} className="gx" role="dialog" aria-label="The galaxy" data-testid="galaxy" tabIndex={-1}>
      <canvas data-g="sky" tabIndex={0} role="application" aria-label="3D model of the Milky Way. Drag or use the arrow keys to turn, scroll or use plus and minus to zoom, 0 shows the whole galaxy, slash goes to the search box." />
      <div data-g="names" aria-hidden="true" />
      <section data-g="read"><h1 data-g="head">Kardashev scale</h1><p data-g="k" /><p data-g="y" /><p data-g="w" /><h2 data-g="stage" /><p data-g="r" /><p data-g="edge" /></section>
      <section data-g="card" hidden><h2 data-g="n" /><p data-g="also" /><p data-g="d" /><p data-g="s" /><p data-g="t" /></section>
      <p data-g="hint">Drag to turn, scroll to zoom. Click a name or a star to go there.</p>
      <button type="button" className="gxclose" onClick={onClose}>Back to the Earth</button>
      <div data-g="foot">
        <div data-g="bar">
          <button data-g="play" type="button">Play</button>
          <div data-g="track">
            <div data-g="line"><div data-g="marks" aria-hidden="true" /><input data-g="scale" type="range" min="2" max="3" step="0.001" defaultValue="2" aria-label="Kardashev scale, up to 3" /></div>
            <div data-g="ends"><span data-g="low">2, a star</span><span data-g="span" /><span>3, a galaxy</span></div>
          </div>
          <button data-g="how" className="how" type="button" aria-expanded="false">What is a guess?</button>
        </div>
        <div data-g="row">
          <div data-g="ask"><input data-g="find" type="search" placeholder="Find a star, planet or nebula" aria-label="Find a star, planet or nebula" autoComplete="off" spellCheck={false} /><div data-g="found" hidden /></div>
          <nav data-g="go" aria-label="Places"><button data-g="all" type="button" disabled>Whole galaxy</button></nav>
        </div>
      </div>
      <section data-g="why" hidden>
        <h2>What is known, and what is a guess</h2>
        <p>Known: <b data-g="n1">123,113</b> stars are loaded, with 7,300 planets and 12,200 nebulae, clusters, pulsars and black holes. They stand where they were measured to be, at their true distance. Go near, and the fainter stars load too, 2.5 million in all (fewer on a phone). Sizes are true, from planets to nebulae.</p>
        <p>Not here: the galaxy has 100 to 400 billion stars, and most have never been seen one by one. Beyond some 3,000 light-years the nameless points are stand-ins, spread the way star counts say. Another 7,900 nebulae and clusters have a name but no distance in these lists, so they are left out.</p>
        <p>The disc really is thin: about 100,000 light-years wide, with most of its stars inside a layer some 2,000 thick. It bends up on one side and down on the other. Nobody has seen it from outside; the arms follow radio maps (Reid and others, 2019).</p>
        <p>A star&apos;s width and heat are worked out from its colour and brightness. Planets of other stars have the right size, but their looks are a guess, and so are the shapes of the clouds up close. Time runs faster than in life, so that one can see planets move.</p>
        <p>A guess: everything about people beyond 2. Type III is taken here as 10³⁶ watts. The border moves at a tenth of the speed of light. Shells and swarms stand at the distance of Mercury, scaled to each star&apos;s light; their plates and sails are drawn far larger than real ones would be, and each stands for a great many. Stars in dark red have a shell: what people use turns into heat.</p>
        <p>Sources: AT-HYG 3.2 star catalogue by David Nash (CC BY-SA 4.0), Stellarium lists of nebulae, planets and pulsars (GPL), Unified Cluster Catalogue (GPL 3), planet maps by Solar System Scope (CC BY 4.0) and NASA, warp of the disc after Skowron and others, 2019.</p>
        <button data-g="shut" type="button">Close</button>
      </section>
      <p data-g="wait" role={failed ? 'alert' : 'status'}>{failed ? 'The galaxy could not start. Turn on hardware acceleration in your browser settings, then reload the page. Your progress is safe.' : 'Loading the stars'}</p>
    </div>
  );
}
