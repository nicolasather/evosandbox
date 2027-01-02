'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { mountGalaxy, type GalaxyHandle, type GalaxyOptions } from './engine';
import './galaxy.css';

/* THE GALAXY (owner, 27/12/2026; one with the Earth tab since 28/12/2026): the Milky Way at true size, further out than the solar system of the Earth tab.
   It lies over the globe and shows only while the eye is out there. The scale, the reading and the bar are the Earth tab's; this holds the stars, their names,
   the search and the notes. The stars are in public/galaxy, the road from 2 to 3 in lib/galaxy/scale. */

export function GalaxyView({ shown, playing, onHandle, onFail, onPlayPress, children, ...opts }: Omit<GalaxyOptions, 'onLost' | 'test'> & { /** what a guest lays over the stars */ children?: ReactNode; shown: boolean; playing: boolean; onHandle: (h: GalaxyHandle | null) => void; /** it cannot be drawn, or was taken away */ onFail: () => void; onPlayPress: () => void }) {
  const box = useRef<HTMLDivElement>(null), now = useRef({ opts, onHandle, onFail });
  useEffect(() => { now.current = { opts, onHandle, onFail }; });
  useEffect(() => {
    const el = box.current; if (!el) return; let h: GalaxyHandle | undefined; const o = () => now.current.opts, fail = () => queueMicrotask(() => now.current.onFail());
    /* one turn later, so that a mount which is undone at once (React's strict mode) never takes the canvas and gives its context back */
    const begin = setTimeout(() => { try {
      h = mountGalaxy(el, { k: o().k, lights: o().lights, onReady: () => { now.current.onHandle(h!); o().onReady?.(); }, onHome: (az, e, id) => o().onHome(az, e, id), onScale: k => o().onScale?.(k), onPlay: on => o().onPlay?.(on), onSpan: t => o().onSpan?.(t),
        beside: () => o().beside?.() ?? [], guest: o().guest, bare: o().bare, onLost: fail, test: window.location.hash === '#galaxy-test' });
    } catch (e) { console.error(e); fail(); } });
    return () => { clearTimeout(begin); h?.stop(); now.current.onHandle(null); };
  }, []);
  useEffect(() => { if (shown) box.current?.focus({ preventScroll: true }); }, [shown]);
  return (
    <div ref={box} className="gx" role="region" aria-label="The galaxy" data-testid="galaxy" data-shown={shown || undefined} data-bare={opts.bare || undefined} aria-hidden={!shown} inert={!shown} tabIndex={-1}>
      <canvas data-g="sky" tabIndex={0} role="application" aria-label="3D model of the Milky Way. Drag or use the arrow keys to turn, scroll or use plus and minus to zoom, 0 shows the whole galaxy, slash goes to the search box, Escape goes back to the Earth." />
      <div data-g="names" aria-hidden="true" />
      {children}
      <section data-g="card" hidden><h2 data-g="n" /><p data-g="also" /><p data-g="d" /><p data-g="s" /><p data-g="t" /></section>
      <div data-g="foot">
        <div data-g="row">
          {/* one box to go anywhere; a click into it offers well-known places, and what is known and what is a guess */}
          <div data-g="ask"><input data-g="find" type="search" placeholder="Find a star, planet or nebula" aria-label="Find a star, planet or nebula" autoComplete="off" spellCheck={false} /><div data-g="found" hidden /></div>
          {playing && <button data-g="play" type="button" onClick={onPlayPress}>Pause</button>}
        </div>
      </div>
      <section data-g="why" hidden>
        <h2>What is known, and what is a guess</h2>
        <p>Known: <b data-g="n1">123,113</b> stars are loaded, with 7,300 planets and 12,200 nebulae, clusters, pulsars and black holes. They stand where they were measured to be, at their true distance. Go near, and the fainter stars load too, 2.5 million in all (fewer on a phone). Sizes are true, from planets to nebulae.</p>
        <p>Not here: the galaxy has 100 to 400 billion stars, and most have never been seen one by one. Beyond some 3,000 light-years the nameless points are stand-ins, spread the way star counts say. Another 7,900 nebulae and clusters have a name but no distance in these lists, so they are left out.</p>
        <p>The disc really is thin: about 100,000 light-years wide, with most of its stars inside a layer some 2,000 thick. It bends up on one side and down on the other. Nobody has seen it from outside; the arms follow radio maps (Reid and others, 2019).</p>
        <p>A star&apos;s width and heat are worked out from its colour and brightness. Planets of other stars have the right size, but their looks are a guess, and so are the shapes of the clouds up close. Time runs faster than in life, so that one can see planets move.</p>
        <p>A guess: everything about people beyond 2. Type III is taken here as 10³⁶ watts. The border moves at a tenth of the speed of light. Swarms of mirrors stand at the distance of Mercury, scaled to each star&apos;s light; their plates and sails are drawn far larger than real ones would be, and each stands for a great many. Stars in dark red have a swarm round them: what people use turns into heat.</p>
        <p>Sources: AT-HYG 3.2 star catalogue by David Nash (CC BY-SA 4.0), Stellarium lists of nebulae, planets and pulsars (GPL), Unified Cluster Catalogue (GPL 3), planet maps by Solar System Scope (CC BY 4.0) and NASA, warp of the disc after Skowron and others, 2019.</p>
        <button data-g="shut" type="button">Close</button>
      </section>
      <p data-g="wait" role="status">Loading the stars</p>
    </div>
  );
}
