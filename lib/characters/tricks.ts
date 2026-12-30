/* TRICKS: the crew playing with the screen itself. Out at one side and in at the other, holes in the floor, a shadow with a mind of
   its own; and in every tab something made of what is in that tab. Each is a short routine over a small port, like acts.ts.
   They are pictures only: nothing is pressed, opened, moved for good or taken. */
import type { ActPort, Pt , Thing } from './acts';
import { stepBall, wrapAt, type Ball } from './bounce';
import type { Box, Stagecraft } from './stagecraft';
import type { Soil } from './soil';
import { roomToFloat, runFloat, type FloatId } from './float';
import { lasso, programmed, runScene, type SceneId } from './scenes';
import type { CharacterId } from './types';
import { headroom } from './world/earth';

export type Tab = 'work' | 'graph' | 'arch' | 'time' | 'museum' | 'kardashev' | 'panel' | 'other';
export type TrickId = SceneId | FloatId
  | 'wrap-dash' | 'wrap-fall' | 'wrap-rocket' | 'pinball' | 'portable-hole' | 'slingshot' | 'conga-line' | 'shadow-duel' | 'glitch-hop' | 'spotlight'
  | 'letter-kick' | 'tab-swing' | 'lens-smack' | 'tiny-army' | 'pointer-orbit' | 'rewind' | 'tilt-stomp'
  | 'item-parkour' | 'item-tow' | 'graph-swing' | 'graph-stars' | 'card-flip' | 'card-domino' | 'card-peek'
  | 'time-ride' | 'time-horizon' | 'museum-statue' | 'museum-lasers' | 'museum-portrait' | 'earth-moon' | 'earth-meteor'
  | 'stuck-floor' | 'stuck-bubble' | 'stuck-edge' | 'item-inside' | 'card-trapped' | 'graph-tangled' | 'time-fossil' | 'museum-painting' | 'earth-crater' | 'model-logroll' | 'panel-push'
  | 'zip-line' | 'skip-rope' | 'bowling' | 'leapfrog' | 'grow-shrink' | 'page-peel' | 'card-surf' | 'graph-pluck' | 'time-age' | 'museum-heist' | 'earth-comet';

export interface TrickDef { id: TrickId; name: string; tabs: readonly Tab[] | 'any'; weight: Record<CharacterId, number>; cooldownMs: number; say: Record<CharacterId, string> }
const T = (id: TrickId, name: string, tabs: TrickDef['tabs'], w: [number, number, number], kip: string, vex: string, orra: string, cooldownMs = 75_000): TrickDef =>
  ({ id, name, tabs, weight: { kip: w[0], vex: w[1], orra: w[2] }, cooldownMs, say: { kip, vex, orra } });

export const TRICKS: readonly TrickDef[] = [
  T('wrap-dash', 'Runs out at one side and in at the other', 'any', [2, 2.4, 0.8], 'Shortcut!', 'Too fast for screens.', 'The edges connect.'),
  T('wrap-fall', 'Falls through the floor and in from the ceiling', 'any', [2, 2, 0.8], 'Not agaaain!', 'Still falling. Boring.', 'A closed loop.'),
  T('wrap-rocket', 'Shoots out of the top and up through the floor', 'any', [1.6, 1.6, 1.4], 'Up up up!', 'Mind your heads.', 'Vertical survey.'),
  T('pinball', 'Curls up and bounces off everything', 'any', [2.4, 1.2, 0.5], 'Boing boing boing!', 'Out of my way!', 'Elastic. Very elastic.'),
  T('portable-hole', 'Jumps into a hole and pops out of others', 'any', [2, 2.2, 0.8], 'Wrong hole!', 'You never saw me.', 'Topology is fun.'),
  T('slingshot', 'Pulls the edge of the screen back and lets go', 'any', [2, 1.8, 0.3], 'Three, two, one!', 'Launch me.', 'Tension stored.'),
  T('conga-line', 'Copies of itself dance along behind', 'any', [1.8, 1.6, 0.8], 'Everybody now!', 'More of me. Finally.', 'Peer review.'),
  T('shadow-duel', 'Its shadow gets up and talks back', 'any', [1.4, 2, 1], 'Hey, that is mine!', 'Traitor.', 'An unusual projection.'),
  T('glitch-hop', 'Flickers from place to place', 'any', [1, 2.2, 1.2], 'I feel fuzzy.', 'Lag. Your lag.', 'Packet loss.'),
  T('spotlight', 'Lights out, one star on stage', 'any', [1.6, 2.2, 1], 'Is this on?', 'Finally, my show.', 'A short lecture.', 120_000),
  T('letter-kick', 'Kicks the letters out of a heading', 'any', [2, 2.4, 0.4], 'Oops. Spelling!', 'I fixed your title.', 'Editing.'),
  T('tab-swing', 'Goes hand over hand along the tabs', 'any', [2, 1.4, 0.6], 'Monkey crab!', 'Your tabs are dusty.', 'Navigation.'),
  T('lens-smack', 'Runs into the glass and slides down it', 'any', [1.8, 1.6, 0.4], 'Who cleaned this?', 'I meant that.', 'Transparent. Noted.', 120_000),
  T('tiny-army', 'A troop of tiny ones marches past', 'any', [1.8, 1.6, 1], 'Left, right, left!', 'My minions.', 'Field assistants.'),
  T('pointer-orbit', 'Circles the pointer like a moon', 'any', [1.8, 1.2, 2], 'You are my planet!', 'Dizzy yet?', 'Stable orbit.'),
  T('rewind', 'Falls flat, then runs the film backwards', 'any', [1.4, 1.8, 1.6], 'Undo! Undo!', 'That never happened.', 'Reversing.'),
  T('tilt-stomp', 'Lands so hard that the picture leans', 'any', [1.8, 1.8, 0.3], 'Was that me?', 'Heavy metal.', 'Seismic.', 100_000),
  T('item-parkour', 'Hops across the bench from piece to piece', ['work'], [3, 3, 1.2], 'One at a time.', 'The floor is LAVA!', 'Stepping stones.'),
  T('item-tow', 'Ropes a piece and tows it', ['work'], [2.4, 2, 1], 'Come along, you.', 'Yee-haw! Giddy up!', 'Retrieving sample.'),
  T('graph-swing', 'Swings from find to find on a thread', ['graph'], [4, 4.4, 2.4], 'Wheeee!', 'Webs are easy.', 'Following the links.'),
  T('graph-stars', 'Joins the finds into a star picture', ['graph'], [3, 2.4, 4.4], 'I made a crab!', 'Looks like me.', 'The Great Archivist.'),
  T('card-flip', 'Runs along the cards and flips each one', ['arch'], [4, 3.6, 2], 'Just having a look.', 'Flip! Flip! FLIP!', 'Verso inspected.'),
  T('card-domino', 'Tips one card and they all go', ['arch'], [3.4, 4.4, 1], 'Timber!', 'Beautiful.', 'Order will return.'),
  T('card-peek', 'Hides behind the cards and pops up', ['arch'], [4, 3.4, 2], 'Only me.', 'Peekaboo! Got you!', 'Filed under O.'),
  T('time-ride', 'Rides a card down the road', ['time'], [4, 3.6, 2.4], 'Next stop: now!', 'Drive faster.', 'Through the ages.', 40_000),
  T('time-horizon', 'Runs off to the horizon and back', ['time'], [3.4, 3.4, 2], 'I saw the past!', 'Been there.', 'A brief excursion.', 50_000),
  T('museum-statue', 'Stands still as an exhibit', ['museum'], [3.4, 3, 4], 'Shh. I am art.', 'Priceless.', 'Do not touch.', 50_000),
  T('museum-lasers', 'Gets past the museum’s laser beams', ['museum'], [3, 4.6, 1.4], 'Tiptoe, tiptoe.', 'Child’s play.', 'Security adequate.', 50_000),
  T('museum-portrait', 'Has its portrait hung', ['museum'], [3, 3.4, 3], 'My good side!', 'Hang it higher.', 'A fair likeness.', 50_000),
  T('earth-moon', 'Goes round the world like a moon', ['kardashev'], [4, 3.4, 5], 'Round we go.', 'I am the moon! Wheee!', 'Period: six seconds.', 40_000),
  T('earth-meteor', 'Comes down like a meteor', ['kardashev'], [4, 4.6, 1], 'Incomiiing!', 'Impact is my style.', 'Small extinction.', 40_000),
  // really stuck: it stays there, asking for help, until the player has clicked it free (or it has had enough and gets out by itself)
  T('stuck-floor', 'Goes through the floor and gets wedged', 'any', [2, 1.4, 0.6], 'Stuck! Pull me out!', 'Pull. Now. Please.', 'Assistance required.', 90_000),
  T('stuck-bubble', 'Blows a bubble and ends up inside it', 'any', [2, 1, 1.6], 'Pop it! Pop it!', 'Get me out of here!', 'Please burst this.', 90_000),
  T('stuck-edge', 'Runs into the side of the screen and jams', 'any', [1.6, 2, 0.6], 'My shell is caught!', 'Tug my tail.', 'Wedged. Do pull.', 90_000),
  T('item-inside', 'Climbs into a piece on the bench and cannot get out', ['work'], [2.6, 2.2, 1.6], 'It is dark in here!', 'Who shut the lid?', 'Observing from within.', 60_000),
  T('card-trapped', 'Falls into a card and becomes a drawing', ['arch'], [4, 3.4, 3], 'I am flat! Help!', 'I look good, though.', 'Two dimensions. Odd.', 60_000),
  T('graph-tangled', 'Ties itself up in the threads', ['graph'], [3.4, 3.4, 2], 'Too many threads!', 'Cut me loose.', 'Entangled. Literally.', 60_000),
  T('time-fossil', 'Gets old very quickly', ['time'], [3, 3, 3], 'Chip me out!', 'I aged. Beautifully.', 'I am the exhibit.', 60_000),
  T('museum-painting', 'Climbs into a painting', ['museum'], [3.4, 3.4, 3.4], 'The paint is wet!', 'Hang me properly.', 'Oil on canvas.', 60_000),
  T('earth-crater', 'Lands head first and stays there', ['kardashev'], [4, 4, 1.4], 'Mmmf! Mmmmf!', 'Mmf. Mmmf!', 'Mmf. (Politely.)', 45_000),
  T('model-logroll', 'Walks on the turning model', ['panel'], [3, 2.4, 2], 'Keep it rolling!', 'Balance is easy.', 'Rotation confirmed.', 25_000),
  T('panel-push', 'Puts its shoulder to the panel', ['panel'], [2.6, 3, 1], 'Budge up!', 'This was in my way.', 'Rearranging.', 40_000),
  T('zip-line', 'Strings a rope across the screen and slides down it', 'any', [2, 2.4, 1], 'Wheeeee!', 'Express delivery.', 'Gravity does the work.', 90_000),
  T('skip-rope', 'Skips with a rope, faster and faster', 'any', [2.2, 1.4, 1], 'One, two, three!', 'Watch the footwork.', 'Eight limbs. One rope.', 80_000),
  T('bowling', 'Rolls along the floor and bowls the others over', 'any', [2.4, 1.6, 0.3], 'Strike!', 'You were in my lane.', 'Pins located.', 90_000),
  T('leapfrog', 'Hops along on the heads of the others', 'any', [2.4, 1.8, 1], 'Sorry! Sorry! Sorry!', 'Useful heads.', 'Stepping stones.', 80_000),
  T('grow-shrink', 'Gets very big, then very small', 'any', [2, 1.6, 1.4], 'I am HUGE!', 'Look up at me.', 'Scale is relative.', 100_000),
  T('page-peel', 'Lifts a corner of the screen and goes in under it', 'any', [2, 2.4, 1.6], 'What is under here?', 'Backstage. Do not follow.', 'Another layer.', 90_000),
  T('card-surf', 'Rides a card like a surfboard', ['arch'], [3, 3.2, 1.6], 'Surf is up!', 'Borrowed. Not stolen.', 'A stable platform.', 70_000),
  T('graph-pluck', 'Plucks a thread and the whole graph rings', ['graph'], [2.6, 2.6, 3], 'Boiiing!', 'My best note.', 'Everything is connected.', 60_000),
  T('time-age', 'Lives a whole life in eight seconds', ['time'], [3, 2.6, 3], 'I grew up so fast!', 'I got better with age.', 'A complete life cycle.', 70_000),
  T('museum-heist', 'Comes down from the ceiling on a rope', ['museum'], [2.4, 4, 1.4], 'Nobody saw me, right?', 'In and out.', 'A quiet inspection.', 70_000),
  // on the ground, with something that is really there (scenes.ts)
  T('burrow', 'Digs itself in here and comes up over there', ['work'], [3, 2, 0.4], 'Back in a minute.', 'Secret tunnel!', 'Subsoil survey.', 150_000),
  T('sand-drawing', 'Draws in the sand with a stick', ['work'], [2.4, 1.4, 2.4], 'I like drawing.', 'Ta-da! Masterpiece!', 'Figure one. A sketch.', 150_000),
  T('pebble', 'Kicks a pebble along', ['work'], [3, 2.4, 0.4], 'My pebble.', 'GOOOAL!', 'Friction, demonstrated.', 150_000),
  T('stargaze', 'Finds itself among the stars', ['work'], [1.4, 0.8, 2.4], 'That one looks like me.', 'I could jump there!', 'I know their names.', 200_000),
  T('nap', 'Has a nap where it stands', ['work'], [1.2, 1.4, 1], 'Just five minutes.', 'Out of battery. Zzz.', 'Resting my eyes.', 240_000),
  T('field-study', 'Looks closely at the nearest piece', ['work'], [1.6, 1, 3], 'Hm, what is this?', 'Ooh! Shiny!', 'Fascinating.', 120_000),
  T('high-five', 'Walks over for a high five', ['work'], [2, 1, 1], 'Up here.', 'High five! Higher!', 'Contact.', 150_000),
  T('dust-off', 'Shakes the dust out of its shell', ['work'], [1.4, 1.8, 1], 'So much sand.', 'Shake it! Shake it!', 'Better.', 150_000),
  // off the ground, among the pieces that float there (float.ts)
  T('balloon', 'Blows itself up like a balloon and floats off', ['work'], [2.6, 1.8, 1], 'Deep breath.', 'Watch me go BIG!', 'Displacing some air.', 240_000),
  T('bubble-ride', 'Goes up in a soap bubble and runs in it', ['work'], [1.2, 0.8, 1], 'Oh, it rolls.', 'Hamster ball!', 'A closed environment.', 300_000),
  T('moon-hop', 'Hops from piece to piece, light as on the moon', ['work'], [1.4, 1.4, 0], 'Slowly does it.', 'Moon boots!', 'One sixth gravity.', 240_000),
  T('string-lift', 'Is taken up by a piece on a string', ['work'], [1.2, 1.2, 0.4], 'Going up.', 'Taxi! Up, please!', 'An aerial survey.', 240_000),
  T('jelly-swim', 'Swims through the air between the pieces', ['work'], [0, 0, 2.6], 'I would rather walk.', 'Swim? I bounce!', 'The air is lovely.', 180_000),
  // each in its own way (gait.ts): the red one jumps from thing to thing, the blue one floats up to one and studies it
  T('spring-tour', 'Jumps from piece to piece, and off the walls', ['work'], [0, 3, 0], 'I will take the stairs.', 'Boing! Boing! BOING!', 'Elastic potential. Charming.', 40_000),
  T('hover-study', 'Floats up to a piece and takes notes', ['work'], [0, 0, 3], 'What does it say?', 'Boring! Bouncy, though?', 'Hold still, please. Science.', 45_000),
  T('earth-comet', 'Rides a rock past the planet', ['kardashev'], [3, 3, 2], 'Hold on tight!', 'Make a wish.', 'Period: nine seconds.', 60_000),
];
/** These take the whole picture with them: the lights go out, a heading loses its letters, the page leans. Good to look up at, bad to be
    working under: only when the player has been sitting still for a while. */
export const TAKES_THE_SCREEN: ReadonlySet<TrickId> = new Set<TrickId>(['spotlight', 'letter-kick', 'tilt-stomp', 'page-peel', 'lens-smack', 'grow-shrink', 'rewind', 'tab-swing', 'pointer-orbit']);
export const STILL_MS = 25_000;
export const trickOf = (id: string): TrickDef | undefined => TRICKS.find(t => t.id === id);

/** Weighted pick of one that belongs in this tab and has rested. Pure (pass `rnd`). `ownOnly`: leave out what can happen anywhere. `still`: the player is doing nothing. */
/** Of its own accord it only does what is on the programme (scenes.ts); the rest is there for whoever asks for it by name. */
export function chooseTrick(c: CharacterId, tab: Tab, last: ReadonlyMap<string, number>, now: number, rnd: () => number = Math.random, ownOnly = false, still = true): TrickDef | null {
  const open = TRICKS.filter(t => (t.tabs === 'any' ? !ownOnly : t.tabs.includes(tab)) && (still || !TAKES_THE_SCREEN.has(t.id)) && now - (last.get(t.id) ?? -Infinity) >= t.cooldownMs && programmed(t.id, c) > 0);
  // what belongs to the tab comes up more often than what can happen anywhere
  const w = (t: TrickDef) => programmed(t.id, c) * (t.tabs === 'any' ? 1 : 1.8);
  let r = rnd() * open.reduce((s, t) => s + w(t), 0);
  for (const t of open) { r -= w(t); if (r <= 0) return t; }
  return open[open.length - 1] ?? null;
}

export interface Pose { x: number; y: number; rot?: number; sx?: number; sy?: number; o?: number; /** hide everything below this height (it is going into a hole, or stands behind something) */ cut?: number | 'soil'; /** feet this far above y; the shadow stays at y */ lift?: number; /** full of air: 0 as it always is … 1 as round as it gets */ puff?: number }
export interface TrickPort extends ActPort {
  art: Stagecraft;
  /** put it somewhere every frame until `f` returns null. `t` in seconds. True if it ran to the end. */
  drive(f: (t: number, dt: number) => Pose | null, o?: { legs?: boolean; /** it is in the ground: no shadow, and legs folded */ below?: boolean }): Promise<boolean>;
  /** how far it may go to either side: beside the inventory, not in front of it */
  left: number; right: number;
  /** the ground, where there is one that can be dug */
  soil: Soil | null;
  /** a clod of earth thrown up from the ground */
  clod(x: number, y: number, dir: 1 | -1): void;
  /** turn the eyes that way */
  look(d: 1 | -1 | 0): void;
  /** hold a pose until the next one (not waited for) */
  pose(clip: string): void;
  seen(selector: string, limit?: number, partly?: boolean): { el: HTMLElement; box: Box }[];
  /** the others that are standing about on the floor and have nothing to do */
  mates(): { c: CharacterId; x(): number; act(clip: string): void }[];
  /** where its feet are this moment, also in the middle of a jump or a walk */
  live(): Pt;
  /** where its claw is on the screen this moment: ropes, threads and throws start there */
  claw(side?: 'L' | 'R'): { x: number; y: number };
  /** get a thing out from behind the shell and hold on to it (null: put it back). True once it is in the claw. */
  take(kind: 'rope' | 'spool' | 'hole' | 'hammer' | 'marker' | null): Promise<boolean>;
  /** the thing leaves the claw here and now (thrown, let go) */
  letGo(): void;
  /** it is stuck until the player has clicked it this many times; `hit` is called at each click. 0 = free again */
  trap(clicks: number, hit: () => void): void;
  /** clicks still needed */
  trapped(): number;
  /** legs turning under it without going anywhere, px per s (0 = off) */
  spin(speed: number): void;
  /** where a piece is at this moment: it may have been moved since the scene began */
  where(t: Thing): Pt | null;
  grab(t: Thing): { at(): Pt; move(x: number, y: number): boolean; drop(): void } | null;
  /** may this piece be pushed that way? Not if it would run into another one: two pieces that meet are the player's business. */
  free(t: Thing, dx: number, dy: number, by: number): boolean;
  /** a small sound of something that happens to it */
  noise(id: 'pop' | 'hiss' | 'puff' | 'plip' | 'crackle' | 'clack', vol?: number, rate?: number): void;
  filter(css: string): void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const cx = (p: TrickPort, x: number) => Math.max(p.S / 2 + 8, Math.min(p.W - p.S / 2 - 8, x));
const floor = (p: TrickPort) => p.H - 8;

/** The back of a lifted page: dark in the crease, a bright bend beside it, then the paper itself. Returns the way to lay it from the crease to the free corner. */
function curlPaint(svg: SVGElement): (x1: number, y1: number, x2: number, y2: number) => void {
  const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'linearGradient'); g.setAttribute('id', 'crew-curl'); g.setAttribute('gradientUnits', 'userSpaceOnUse');
  for (const [at, mix] of [[0, 'var(--ink-3)'], [0.1, 'color-mix(in srgb,var(--ink-4) 60%,#fff)'], [0.24, 'var(--ink-4)'], [0.7, 'var(--ink-3)'], [1, 'var(--ink-2)']] as const) {
    const q = document.createElementNS(NS, 'stop'); q.setAttribute('offset', String(at)); q.style.stopColor = mix; g.appendChild(q);
  }
  svg.prepend(g);
  return (x1, y1, x2, y2) => { g.setAttribute('x1', x1.toFixed(1)); g.setAttribute('y1', y1.toFixed(1)); g.setAttribute('x2', x2.toFixed(1)); g.setAttribute('y2', y2.toFixed(1)); };
}

/** Somewhere to stand or hang along a row of like things: cards, tabs, chips, buttons. The longest row that is in reach. */
function rows(list: { el: HTMLElement; box: Box }[]): { el: HTMLElement; box: Box }[][] {
  const m = new Map<number, { el: HTMLElement; box: Box }[]>();
  for (const c of list) { const top = c.box.y - c.box.h / 2, k = [...m.keys()].find(q => Math.abs(q - top) < 8) ?? top; m.set(k, [...(m.get(k) ?? []), c]); }
  // a wide gap ends the row: what is on the far side of the screen is another row
  const out: { el: HTMLElement; box: Box }[][] = [];
  for (const r of m.values()) { r.sort((a, b) => a.box.x - b.box.x); let run: typeof r = []; for (const c of r) { const q = run[run.length - 1]; if (q && c.box.x - c.box.w / 2 - (q.box.x + q.box.w / 2) > 240) { out.push(run); run = []; } run.push(c); } out.push(run); }
  return out.filter(r => r.length > 1);
}
/** Stuck: hold it at `at`, struggling, until the player has pulled it free or it gives up waiting. `tug` runs 1 → 0 after each click. */
async function stuck(p: TrickPort, clicks: number, clip: string, at: (t: number, tug: number, left: number) => Pose, secs = 15): Promise<'freed' | 'alone' | 'cut'> {
  let tug = 0, next = 0; p.trap(clicks, () => { tug = 1; const h = p.here(); p.art.bits(h.x, Math.min(h.y, p.H) - p.S * 0.4, 5, 'star'); });
  let how: 'freed' | 'alone' = 'alone';
  const ok = await p.drive((t, dt) => { tug *= Math.exp(-dt * 6); if (t > next) { next = t + 1.25; p.pose(clip); } const left = p.trapped(); if (left <= 0 && tug < 0.55) { how = 'freed'; return null; } if (t > secs) return null; return at(t, tug, left); });
  p.trap(0, () => {}); return ok ? how : 'cut';
}

/** Turned about its middle, not its feet: where the feet have to be for the middle to be at (x, y). Anything tumbling through the air. */
export const about = (x: number, y: number, rot: number, S: number) => { const r = (rot * Math.PI) / 180; return { x: x - (S / 2) * Math.sin(r), y: y + (S / 2) * Math.cos(r), rot }; };
/** Where the player can get at it: not in the corners, where buttons and messages lie over it. */
const clear = (p: TrickPort, x: number) => Math.max(p.W * 0.2, Math.min(p.W * 0.64, x));
/** how high each of them is, from the feet to the top of the head */
const tall = (c: CharacterId, S: number) => S * (c === 'kip' ? 0.6 : c === 'vex' ? 0.95 : 0.84);
/** From the ground on the end of a line, from hold to hold: one body and one gravity. Thrown up, caught by the line, let go on the way
 *  up, caught by the next. The line runs from its claw all the time, and is reeled in, never cut short. */
async function swingBy(p: TrickPort, cls: string, d0: 1 | -1, most: number, hold: (x: number, y: number, d: number, n: number) => { x: number; y: number; el?: Element } | null, turn: boolean): Promise<boolean> {
  const { W, H, S, art } = p; let d = d0;
  if (!await p.play('leap-crouch')) return false;
  const s = art.sheet(cls), line = art.draw(s, 'path', {}), knot = art.draw(s, 'circle', { r: 0 }), up = S * 0.8; p.pose('hang-one');
  const a = p.here(); let x = a.x, y = a.y - up, vx = d * 190, vy = -860, k: { x: number; y: number; el?: Element } | null = null, len = 0, shot = 0, n = 0, bank = 0, on = 0, over = false;
  const want = H * 0.3;
  const ok = await p.drive((t, dt) => {
    if (t > 15) return null; const steps = 5, h = dt / steps, tight = () => !!k && shot >= 1; on = tight() ? on + dt : 0;
    if (k && shot < 1) { shot = Math.min(1, shot + dt / 0.17); if (shot >= 1) { len = Math.hypot(x - k.x, y - k.y) + 4; if (k.el) art.wobble(k.el, 'press'); } }
    for (let i = 0; i < steps; i++) {
      vy += 1500 * h; if (tight()) { vx += d * (on > 1.1 ? 760 : 300) * h; len = Math.max(want, len - 430 * h); } x += vx * h; y += vy * h;
      if (k && tight()) { const dx = x - k.x, dy = y - k.y, r = Math.hypot(dx, dy) || 1; if (r > len) { const ux = dx / r, uy = dy / r, out = vx * ux + vy * uy; x = k.x + ux * len; y = k.y + uy * len; if (out > 0) { vx -= out * ux; vy -= out * uy; } } }
    }
    if (!k && !over && vy > -330) {
      if (turn && ((d > 0 && x > W - 250) || (d < 0 && x < 250))) { d = -d as 1 | -1; vx *= 0.4; p.face(d); }
      const next = n >= most ? null : hold(x, y, d, n); if (!next) over = true; else { k = next; shot = 0; n++; p.pose('hang-one'); }
    }
    if (over && !k && vy > -40) return null;
    if (k && tight() && on > 0.25 && (x - k.x) * d > len * 0.5 && vy < 60) { k = null; vy = Math.min(vy, -330) - 90; vx += d * 40; p.pose('hang-two'); }
    // too near the wall, or hanging there going nowhere: it lets go and turns round
    if (k && tight() && (on > 2.4 || (turn && (d > 0 ? x > W - S * 0.8 : x < S * 0.8)))) { k = null; d = (turn ? -d : d) as 1 | -1; vx = d * Math.max(160, Math.abs(vx) * 0.6); vy = Math.min(vy, -420); p.face(d); p.pose('hang-two'); }
    const c = p.claw(); if (k) { const e = { x: lerp(c.x, k.x, shot), y: lerp(c.y, k.y, shot) }; line.setAttribute('d', `M${c.x.toFixed(1)} ${c.y.toFixed(1)} L${e.x.toFixed(1)} ${e.y.toFixed(1)}`); line.style.opacity = '1'; knot.setAttribute('cx', String(k.x)); knot.setAttribute('cy', String(k.y)); knot.setAttribute('r', shot >= 1 ? '4' : '0'); } else { line.style.opacity = '0'; knot.setAttribute('r', '0'); }
    const lean = k && tight() ? Math.atan2(k.x - x, y - k.y) * 40 : vx * 0.03; bank += (lean - bank) * Math.min(1, dt * 9);
    x = Math.max(S / 2, Math.min(W - S / 2, x)); if (y > H - 10 - up) { y = H - 10 - up; vy = Math.min(vy, 0); }
    return { x, y: y + up, rot: bank };
  });
  s.remove(); void p.take(null); if (!ok) return false;
  return await p.leap({ x: cx(p, p.here().x + d * 90), y: floor(p) });
}
/** places to stand: the tops of what is on the page */
function perches(p: TrickPort): Pt[] { return p.seen('.wb-body, .arch-grid .card, .view.on h1, .view.on h2, .view.on button', 60, true).map(b => ({ x: cx(p, b.box.x), y: b.el.classList.contains('wb-body') ? b.box.y - b.box.h * 0.26 : b.box.y - b.box.h / 2 + 3 })).filter(q => q.y > p.S + 12 && q.y < p.H - p.S); }

/** one hop as numbers: from a to b over `up` px */
const hop = (a: Pt, b: Pt, up: number, t: number): Pose => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) - 4 * up * t * (1 - t) });

export async function runTrick(id: TrickId, p: TrickPort): Promise<void> {
  const say = () => p.say(trickOf(id)!.say[p.c]);
  const { W, H, S, art } = p;
  switch (id) {
    /* ── the edges of the screen ── */
    case 'wrap-dash': {
      const a = p.here(), d: 1 | -1 = p.rnd() < 0.5 ? 1 : -1;
      if (a.y < floor(p) - 20 && !await p.leap({ x: a.x, y: floor(p) })) return;
      p.face(d); p.pose('leap-crouch'); p.spin(900);
      for (let i = 0; i < 5; i++) { art.bits(p.here().x - d * 24, floor(p), 3); if (!await p.wait(130)) return; }
      p.spin(0); say(); p.pose('walk-hurry');
      const x0 = p.here().x, total = W * 3 + (p.rnd() * 0.5 + 0.2) * W, v1 = Math.max(1100, W * 1.05); let went = 0, lap = 0, last = 0;
      const twin = art.copy();
      const ok = await p.drive((t, dt) => {
        const left = total - went, v = Math.min(200 + t * 2600, v1, 90 + left * 2.6);
        went += v * dt; if (left < 4) return null;
        const w = wrapAt(x0 + d * went, W, S), y = floor(p);
        if (Math.abs(w.laps) !== lap) { lap = Math.abs(w.laps); art.slit(d > 0 ? 'right' : 'left', y - S / 2); art.slit(d > 0 ? 'left' : 'right', y - S / 2); p.pose('walk-hurry'); }
        const lean = d * Math.min(14, v / 90), sx = 1 + Math.min(0.28, v / 5200);
        if (twin) { twin.el.style.opacity = w.twin === null ? '0' : '1'; if (w.twin !== null) twin.at(w.twin, y, lean, sx, 1 / sx); }
        if (t - last > 0.045 && v > 500) { last = t; art.ghost(w.x, y, lean, 300, 0.3, sx, 1 / sx); }
        return { x: w.x, y, rot: lean, sx, sy: 1 / sx };
      }, { legs: true });
      twin?.remove(); if (!ok) return;
      art.bits(p.here().x + d * 20, floor(p), 7); await p.play('walk-stop-skid'); await p.play('emotion-proud');
      return;
    }
    case 'wrap-fall': case 'wrap-rocket': {
      const up = id === 'wrap-rocket', a = p.here(), x = cx(p, a.x);
      if (up) { p.face(1); if (!await p.play('leap-crouch')) return; }
      else {
        const s = art.sheet(), hole = art.draw(s, 'ellipse', { cx: x, cy: floor(p) - 2, rx: 1, ry: 1, class: 'hole' });
        p.pose('idle-look-down');
        for (let i = 1; i <= 8; i++) { hole.setAttribute('rx', String(i * 7)); hole.setAttribute('ry', String(i * 1.7)); if (!await p.wait(34)) return; }
        if (!await p.wait(420)) return;
        void art.fade(s, 900);
      }
      say(); p.pose(up ? 'move-flight-glide' : 'leap-air');
      const y0 = a.y, turns = 3 + Math.floor(p.rnd() * 2), end = up ? -(turns * H) - y0 + floor(p) : turns * H + floor(p) - y0;
      let v = up ? -200 : 0, went = 0, lap = 0, last = 0; const twin = art.copy(), drift = (p.rnd() - 0.5) * W * 0.5;
      const ok = await p.drive((t, dt) => {
        v = up ? Math.max(-1750, v - 2400 * dt) : Math.min(1900, v + 2100 * dt); went += v * dt;
        // a rocket runs out of push in the last screen and comes back down on its feet
        if (up ? went <= end + H * 0.35 : went >= end) return null;
        const w = wrapAt(y0 + went - S / 2, H, S), k = went / end, px = cx(p, x + drift * sm(k)), st = 1 + Math.min(0.3, Math.abs(v) / 6000);
        if (Math.abs(w.laps) !== lap) { lap = Math.abs(w.laps); art.slit(up ? 'top' : 'bottom', px); art.slit(up ? 'bottom' : 'top', px); }
        const y = w.x + S / 2;
        if (twin) { twin.el.style.opacity = w.twin === null ? '0' : '1'; if (w.twin !== null) twin.at(px, w.twin + S / 2, 0, 1 / st, st); }
        if (t - last > 0.05) { last = t; art.ghost(px, y, 0, 280, 0.28, 1 / st, st); }
        return { x: px, y, rot: up ? 0 : Math.sin(t * 9) * 9, sx: 1 / st, sy: st };
      });
      twin?.remove(); if (!ok) return;
      const at = p.here();
      if (up) { if (await p.leap({ x: at.x, y: floor(p) }, { clear: 0 })) await p.play('emotion-proud'); return; }
      art.quake(9); art.ring(at.x, floor(p), 130); art.bits(at.x, floor(p), 12);
      await p.play('leap-splat'); await p.play('silly-shake-head');
      return;
    }
    case 'pinball': {
      if (!await p.play('leap-crouch')) return;
      p.pose('shell-tuck'); if (!await p.wait(420)) return; say();
      const things = p.seen('button, .panel, h2, .wb-body', 26).filter(b => b.box.w < W * 0.4 && b.box.h < H * 0.4);
      const a = p.here(), r = S * 0.36;
      let b: Ball = { x: a.x, y: Math.min(H - r, a.y - r), vx: (p.rnd() < 0.5 ? -1 : 1) * (620 + p.rnd() * 260), vy: -1150, r }, rot = 0, last = 0, squash = 0;
      const boxes = things.map(t => t.box).filter(q => Math.abs(q.x - b.x) > q.w / 2 + r || Math.abs(q.y - b.y) > q.h / 2 + r), els = boxes.map(q => things.find(t => t.box === q)!.el);
      const ok = await p.drive((t, dt) => {
        const s = stepBall(b, dt, W, H, boxes, 760, t < 5.5 ? 0.93 : 0.6); b = s.ball; rot += (b.vx / r) * dt * 57; squash *= Math.exp(-dt * 11);
        if (s.hit && s.hit.speed > 170) {
          squash = Math.min(0.32, s.hit.speed / 3200); art.bits(b.x, b.y, 3, 'star');
          if (s.hit.box !== undefined) art.wobble(els[s.hit.box], Math.abs(b.vx) > Math.abs(b.vy) ? 'side' : 'press', b.vx > 0 ? -1 : 1);
          else if (s.hit.speed > 700) art.ring(b.x, s.hit.wall === 'top' ? 0 : s.hit.wall === 'bottom' ? H : b.y, 60, 0.5);
        }
        if (t - last > 0.06 && Math.hypot(b.vx, b.vy) > 420) { last = t; art.ghost(b.x, b.y + S * 0.33, rot, 260, 0.26); }
        if (t > 9 || (t > 6 && Math.hypot(b.vx, b.vy) < 90 && b.y > H - r - 4)) return null;
        return { x: b.x, y: b.y + S * 0.33, rot, sx: 1 + squash, sy: 1 - squash };
      });
      if (!ok) return;
      const e = p.here(), r0 = ((rot % 360) + 540) % 360 - 180;
      if (!await p.drive(t => (t > 0.45 ? null : { x: e.x, y: lerp(e.y, floor(p), sm(t / 0.45)), rot: r0 * (1 - sm(t / 0.45)) }))) return;
      p.status('dizzy', 2600); await p.play('shell-peek');
      return;
    }
    case 'portable-hole': {
      const y = floor(p); if (p.here().y < y - 20 && !await p.leap({ x: p.here().x, y })) return;
      const s = art.sheet(), put = (x: number) => { const e = art.draw(s, 'ellipse', { cx: x, cy: y - 3, rx: S * 0.52, ry: S * 0.13, class: 'hole' }); void art.fly(e, [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'scale(1)' }], 260); return e; };
      const shut = (e: SVGElement) => void art.fly(e, [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], 240);
      const a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1, x1 = cx(p, a.x + d * S * 1.3);
      p.face(d); if (!await p.take('hole')) return;
      p.pose('throw-over'); if (!await p.wait(330)) return;
      const cw = p.claw(); p.letGo(); const flap = art.draw(s, 'ellipse', { cx: 0, cy: 0, rx: S * 0.2, ry: S * 0.12, class: 'hole' });
      if (!await p.drive(t => { const k = t / 0.42; if (k > 1) return null; const q = hop({ x: cw.x, y: cw.y }, { x: x1, y: y - 3 }, 46, k); flap.setAttribute('cx', q.x.toFixed(1)); flap.setAttribute('cy', q.y.toFixed(1)); flap.setAttribute('rx', String(S * (0.2 + 0.32 * k))); flap.setAttribute('ry', String(S * (0.12 + 0.01 * Math.sin(k * 20)))); return a; })) return;
      flap.remove(); const first = put(x1); art.bits(x1, y, 4); if (!await p.wait(260)) return;
      const into = async (x: number, from: Pt) => { if (!await p.play('leap-crouch')) return false; p.pose('leap-air'); return p.drive(t => { const u = t / 0.56; if (u > 1.5) return null; const q = u < 1 ? hop(from, { x, y }, 70, u) : { x, y: y + (u - 1) * 2 * S * 1.15 }; return { ...q, cut: u > 0.6 ? y : undefined }; }); };
      if (!await into(x1, a)) return; shut(first);
      const n = 3; let e: SVGElement | null = null, x = x1;
      for (let i = 0; i < n; i++) {
        x = cx(p, W * (0.12 + 0.76 * p.rnd())); e = put(x);
        if (!await p.drive(t => (t > 0.3 ? null : { x, y: y + S * 1.2, cut: y }))) return;
        p.pose(i === n - 1 ? 'leap-air' : 'idle-look-left'); if (i === 1) say();
        const last = i === n - 1;
        if (!await p.drive(t => (last ? (t > 0.42 ? null : { x, y: lerp(y + S * 1.2, y - S * 1.1, Math.sin((t / 0.42) * 1.57)), cut: t < 0.24 ? y : undefined })
          : t > 1.5 ? null : { x, y: y + S * (1.2 - 0.72 * (sm(t / 0.22) - sm((t - 1.22) / 0.26))), cut: y }))) return;
        shut(e);
      }
      if (await p.leap({ x: cx(p, x + d * S * 1.4), y }, { clear: 20 })) await p.play('emotion-proud');
      return;
    }
    case 'slingshot': {
      const a0 = p.here(), side: 1 | -1 = a0.x < W / 2 ? -1 : 1, edge = side < 0 ? 0 : W, y = floor(p);
      if (!await p.go({ x: cx(p, edge), y })) return;
      const s = art.sheet('crew-band'), line = art.draw(s, 'path', { class: 'band' }), mid = y - S * 0.42;
      const band = (x: number, yy = mid) => line.setAttribute('d', `M${edge} ${mid - 120} Q${edge} ${mid - 40} ${x} ${yy} Q${edge} ${mid + 40} ${edge} ${mid + 120}`);
      p.face(side); p.pose('push-heave');
      const from = p.here(), far = edge - side * Math.min(W * 0.34, 330);
      if (!await p.drive(t => { if (t > 1.7) return null; const k = sm(t / 1.35), shiver = t > 1 ? Math.sin(t * 90) * 2 : 0, x = lerp(from.x, far, k) + shiver; band(x + side * S * 0.2); return { x, y, rot: side * 10 * k, sx: 1 + 0.2 * k, sy: 1 - 0.12 * k }; }, { legs: true })) return;
      say(); p.pose('leap-air');
      // let go: the band throws it out through its own side and in at the other
      const total = Math.abs(edge - far) + W * (1.25 + p.rnd() * 0.4); let went = 0, v = 2300, last = 0, lap = 0; const twin = art.copy();
      void art.fly(line, [{ opacity: 1 }, { opacity: 0 }], 500); band(edge);
      const ok = await p.drive((t, dt) => {
        v = Math.max(560, v - 900 * dt); went += v * dt; if (went >= total) return null;
        const w = wrapAt(far + side * went, W, S), yy = y - 300 * Math.min(1, went / total) * (1 - went / total) * 4 * 0.8;
        if (w.laps !== 0 && !lap) { lap = 1; art.slit(side > 0 ? 'right' : 'left', yy - S / 2); art.slit(side > 0 ? 'left' : 'right', yy - S / 2); }
        if (twin) { twin.el.style.opacity = w.twin === null ? '0' : '1'; if (w.twin !== null) twin.at(w.twin, yy); }
        if (t - last > 0.04) { last = t; art.ghost(w.x, yy, side * went * 0.5, 300, 0.3); }
        return { x: w.x, y: yy, rot: side * went * 0.5 };
      });
      twin?.remove(); if (!ok) return;
      await p.leap({ x: cx(p, p.here().x + side * 60), y: floor(p) }, { clear: 0, splat: true }); art.quake(6);
      return;
    }

    /* ── more than one of it ── */
    case 'conga-line': {
      const y = floor(p); if (p.here().y < y - 20 && !await p.leap({ x: p.here().x, y })) return;
      const a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1, n = 6; p.face(d); p.pose('snap-rave');
      const line = Array.from({ length: n }, () => art.copy('crew-walker')).filter(e => !!e), trail: { x: number; t: number }[] = []; say();
      const beat = (t: number) => Math.abs(Math.sin(t * 7));
      const ok = await p.drive(t => {
        const x = a.x + d * Math.min(t, 6) * 120; trail.push({ x, t });
        if (t > 6.2 || x > W + S || x < -S) return null;
        line.forEach((c, i) => {
          // each one steps out from behind it, one after another
          const lag = (i + 1) * 0.5, q = t < lag ? null : trail.find(k => k.t >= t - lag); c.el.style.opacity = q ? String(0.95 - i * 0.1) : '0'; c.el.style.zIndex = '-1';
          if (q) { const out = sm((t - lag) / 0.4); c.at(lerp(x, q.x, out), y, Math.sin(t * 7 + i) * 7, 0.8 + 0.2 * out, 0.8 + 0.2 * out, beat(t - lag * 0.4) * 13); c.step(t * 1.6 + i * 0.3); }
        });
        if (Math.floor(t * 7) % 7 === 0) p.pose('snap-rave');
        return { x: cx(p, x), y, lift: beat(t) * 12, rot: Math.sin(t * 7) * 7 };
      }, { legs: true });
      // and back into it
      line.forEach((c, i) => void art.fly(c.el, [{ opacity: 0.8, translate: '0 0' }, { opacity: 0, translate: `${d * S * 0.8 * (i + 1) * 0.6}px 0` }], 360, (line.length - i) * 60, 'ease-in')); if (!ok) return;
      await p.wait(500); await p.play('emotion-confused');
      return;
    }
    case 'shadow-duel': {
      const y = floor(p); if (p.here().y < y - 20 && !await p.leap({ x: p.here().x, y })) return;
      const a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1, x = cx(p, a.x + d * S * 0.4), sx = cx(p, x + d * S * 1.7); p.face(d);
      const sh = art.copy('crew-shade'); if (!sh) return;
      // it peels off the floor and stands up
      if (!await p.drive(t => { if (t > 1.3) return null; const k = sm(t / 1.2); sh.at(lerp(x, sx, k), y, 0, lerp(1.1, -1, k) || 0.05, lerp(0.12, 1, k)); return { x, y }; })) return;
      p.pose('idle-startle-ready'); if (!await p.wait(600)) return; say();
      // it does everything a moment later, then loses patience
      const moves = (t: number, dd: number): [number, number] => [Math.sin(t * 5) * 18 * dd, Math.abs(Math.sin(t * 5)) * 26]; p.pose('snap-rave');
      if (!await p.drive(t => { if (t > 2.6) return null; const [mx, my] = moves(t, d), [ox, oy] = moves(Math.max(0, t - 0.28), -d); sh.at(sx + ox, y - oy, -ox * 0.5, -1, 1); return { x: x + mx, y: y - my, rot: mx * 0.5 }; })) return;
      p.pose('emote-angry');
      let hit = false; const m = (x + sx) / 2;
      if (!await p.drive(t => {
        if (t > 1) return null; const k = t / 1, j = hop({ x, y }, { x: m - d * S * 0.3, y }, 90, k), q = hop({ x: sx, y }, { x: m + d * S * 0.3, y }, 90, k);
        sh.at(q.x, q.y, -d * 30 * k, -1, 1); if (k > 0.94 && !hit) { hit = true; art.ring(m, y - S * 0.5, 80, 1); art.bits(m, y - S * 0.5, 9, 'star'); } return { ...j, rot: d * 30 * k };
      })) return;
      void art.fly(sh.el, [{ opacity: 1 }, { opacity: 0, filter: 'blur(8px)' }], 500);
      if (await p.leap({ x, y }, { clear: 30, splat: true })) await p.play('emote-laugh');
      return;
    }
    case 'glitch-hop': {
      p.pose('emotion-worried'); say();
      const n = 4;
      for (let i = 0; i < n; i++) {
        const a = p.here(), b = i === n - 1 ? { x: a.x, y: floor(p) } : { x: cx(p, W * (0.12 + 0.76 * p.rnd())), y: floor(p) }, spots = perches(p); if (i < n - 2 && spots.length) Object.assign(b, spots[Math.floor(p.rnd() * spots.length)]);
        const bars = Array.from({ length: 5 }, (_, k) => { const c = art.copy('crew-slice'); if (c) c.el.style.clipPath = `inset(${k * 20}% -20% ${80 - k * 20}% -20%)`; return c; });
        // slow, soft slips: never a flashing light
        if (!await p.drive(t => {
          if (t > 0.62) return null; const k = sm((t - 0.16) / 0.3), slip = Math.sin(Math.min(1, t / 0.62) * Math.PI);
          bars.forEach((c, j) => { const u = sm(k * 1.8 - j * 0.16); c?.at(lerp(a.x, b.x, u) + (j % 2 ? 1 : -1) * 26 * slip, lerp(a.y, b.y, u)); });
          return { x: k < 0.5 ? a.x : b.x, y: k < 0.5 ? a.y : b.y, o: 0 };
        })) return;
        bars.forEach(c => c?.remove());
        if (!await p.drive(t => (t > 0.35 ? null : { ...b, o: 1 }))) return;
      }
      await p.play('silly-shake-head');
      return;
    }
    case 'tiny-army': {
      const y = floor(p); if (p.here().y < y - 20 && !await p.leap({ x: p.here().x, y })) return;
      if (!await p.play('guide-wave-over')) return; say();
      const d: 1 | -1 = p.here().x < W / 2 ? 1 : -1, n = 14, me = p.here(); p.face(d); p.pose('walk-march');
      const top = tall(p.c, S) + 4, troop = Array.from({ length: n }, () => art.copy('crew-walker')).filter(e => !!e), speed = Math.max(190, W * 0.17);
      const ok = await p.drive(t => {
        const lead = (d > 0 ? -40 : W + 40) + d * speed * t; let out = 0;
        troop.forEach((c, i) => {
          // one line on the same floor as everybody else; at the big one they take a run and jump over it
          const x = lead - d * i * 33, u = (x - me.x) * d / (S * 0.95) , over = Math.abs(u) < 1 ? 1 - u * u : 0; if (d > 0 ? x > W + 40 : x < -40) out++;
          c.at(x, y, over ? u * d * 24 : Math.sin(t * 11 + i) * 3, 0.34, 0.34, over * (top + 14)); c.step(over ? 0.2 : t * 3.2 + i * 0.37, over ? 0.3 : 1);
        });
        if (out === troop.length) return null;
        if (Math.floor(t * 60) % 80 === 0) p.pose('walk-march');
        return { x: me.x, y };
      }, { legs: true });
      if (ok) await p.play('emotion-proud');
      return;
    }

    /* ── lights, glass, film ── */
    case 'spotlight': {
      const at = { x: W / 2, y: floor(p) }; if (!await p.go(at)) return;
      const dark = art.div('crew-dark'), beam = (x: number, y: number, r: number) => { dark.style.setProperty('--x', `${x}px`); dark.style.setProperty('--y', `${y}px`); dark.style.setProperty('--r', `${r}px`); };
      beam(W * 0.2, H * 0.4, 90); void art.fly(dark, [{ opacity: 0 }, { opacity: 1 }], 600);
      // the lamp looks for it first
      if (!await p.drive(t => { if (t > 1.7) return null; const k = sm(t / 1.6); beam(lerp(W * 0.2, at.x, k) + Math.sin(t * 5) * 90 * (1 - k), lerp(H * 0.4, at.y - S / 2, k), lerp(90, S * 1.5, k)); return at; })) return;
      say(); p.pose('snap-rave'); let next = 1.6, dance = 0;
      const ok = await p.drive(t => {
        if (t > 5.4) return null; if (t > next && dance < 2) { next += 1.9; dance++; p.pose(['cheer-spin-burst', 'snap-rave'][dance - 1]); }
        const x = at.x + Math.sin(t * 1.7) * W * 0.13, y = at.y; beam(x, y - S * 0.5, S * 1.5); return { x, y, lift: Math.abs(Math.sin(t * 5.2)) * 14 };
      }, { legs: true });
      if (ok) { p.pose('prank-apology-bow'); art.bits(p.here().x, p.here().y - S, 26, 'paper'); await p.wait(1500); }
      await art.fade(dark, 600);
      return;
    }
    case 'lens-smack': {
      const a = p.here(), mid = { x: W * (0.38 + p.rnd() * 0.24), y: H * 0.66 };
      if (!await p.play('leap-crouch')) return; p.pose('leap-air');
      if (!await p.drive(t => { if (t > 0.62) return null; const k = t / 0.62, e = k * k; return { x: lerp(a.x, mid.x, e), y: lerp(a.y, mid.y + S * 0.9, e) - 120 * k * (1 - k) * 4, rot: 14 * k, sx: 1 + 2 * e }; })) return;
      const s = art.sheet('crew-crack'), c = { x: mid.x, y: mid.y - S * 0.25 };
      for (let i = 0; i < 11; i++) { const g = (i / 11) * 6.28 + p.rnd() * 0.4, l = 90 + p.rnd() * 170, k = 0.45 + p.rnd() * 0.2, b = g + (p.rnd() - 0.5) * 0.5; art.draw(s, 'path', { d: `M${c.x} ${c.y} L${c.x + Math.cos(b) * l * k} ${c.y + Math.sin(b) * l * k} L${c.x + Math.cos(g) * l} ${c.y + Math.sin(g) * l}` }); }
      for (const r of [38, 84]) art.draw(s, 'path', { d: `M${Array.from({ length: 11 }, (_, i) => { const g = (i / 11) * 6.28, q = r * (0.8 + p.rnd() * 0.4); return `${(c.x + Math.cos(g) * q).toFixed(0)} ${(c.y + Math.sin(g) * q).toFixed(0)}`; }).join(' L')} Z` });
      art.quake(9); p.pose('leap-splat'); say();
      // it slides down the inside of the screen, squeaking
      if (!await p.drive(t => { if (t > 2.3) return null; const k = sm(t / 2.3); return { x: mid.x + Math.sin(t * 22) * 1.5, y: lerp(mid.y + S * 0.9, H + S * 1.9, k * k), rot: 14 - 10 * k, sx: 3.2 - 0.5 * k, sy: 2.5 + 0.3 * k }; })) return;
      void art.fade(s, 1200);
      if (!await p.drive(t => (t > 0.5 ? null : { x: cx(p, mid.x), y: floor(p) + S * (1 - sm(t / 0.5)) }))) return;
      p.status('dizzy', 2400); await p.play('silly-dizzy');
      return;
    }
    case 'rewind': {
      const film: Pose[] = [], y = floor(p); let on = true; const rec = () => { if (!on) return; const h = p.live(); film.push({ x: h.x, y: h.y, rot: 0 }); requestAnimationFrame(rec); }; rec();
      const a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1;
      const ok = await p.leap({ x: cx(p, a.x + d * W * 0.16), y }, { clear: H * 0.4 }) && await p.walk({ x: cx(p, a.x + d * W * 0.32), y }, 300) && await p.leap({ x: cx(p, a.x + d * W * 0.44), y }, { clear: 130, splat: true });
      on = false; if (!ok || film.length < 10) return;
      const tape = art.div('crew-tape'); void art.fly(tape, [{ opacity: 0 }, { opacity: 1 }], 200); say(); p.pose('leap-air'); p.face(d);
      let last = 0; const secs = 1.9;
      const back = await p.drive(t => { const k = t / secs; if (k >= 1) return null; const f = film[Math.max(0, Math.round((1 - k) * (film.length - 1)))]; if (t - last > 0.06) { last = t; art.ghost(f.x, f.y, 0, 420, 0.3); } return { ...f, x: f.x + (p.rnd() - 0.5) * 3 }; });
      void art.fade(tape, 300); if (!back) return;
      await p.play('leap-land'); await p.play('emotion-relieved');
      return;
    }
    case 'tilt-stomp': {
      const a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1; if (!await p.go({ x: W * (0.5 + d * 0.3), y: floor(p) })) return;
      const b = p.here(); if (!await p.leap({ x: b.x, y: b.y }, { clear: H * 0.5 })) return;
      art.lean(d * 1.4); art.ring(b.x, b.y, 170); art.bits(b.x, b.y, 14); say(); p.pose('globe-scramble');
      // the floor is not level any more
      if (!await p.drive(t => { if (t > 1.3) return null; const k = Math.sin(t * 3.4) * Math.exp(-t * 1.4); return { x: cx(p, b.x + d * 120 * k), y: b.y, rot: d * 12 * k }; }, { legs: true })) return;
      await p.play('emotion-embarrassed');
      return;
    }
    case 'pointer-orbit': {
      const c0 = p.pointer(); if (!c0) return;
      const R = S * 1.35, a = p.here(); if (!await p.leap({ x: cx(p, c0.x - R), y: Math.max(S + 10, Math.min(H - 10, c0.y + S / 2)) }, { hang: true })) return;
      say(); p.pose('move-flight-glide'); let c = c0, far = false, last = 0;
      const ok = await p.drive((t, dt) => {
        const q = p.pointer() ?? c, k = 1 - Math.exp(-dt * 6); c = { x: lerp(c.x, q.x, k), y: lerp(c.y, q.y, k) }; if (Math.hypot(q.x - c.x, q.y - c.y) > 320) far = true;
        if (t > 7 || far) return null; if (t - last > 2) { last = t; p.pose('move-flight-glide'); }
        const g = Math.PI + 2.7 * (t - 0.6 * (1 - Math.exp(-t / 0.6))), z = Math.sin(g) * sm(t / 0.8); // near in front, far behind
        return { x: c.x + Math.cos(g) * R, y: c.y + z * R * 0.36 + S / 2, rot: Math.cos(g) * 10 * sm(t / 0.6), sx: 1 + z * 0.28, o: z < -0.1 ? 0.6 : 1 };
      });
      if (!ok) return;
      await p.leap({ x: cx(p, p.here().x), y: Math.max(a.y, floor(p)) }, { clear: far ? 0 : 40, splat: far }); if (far) p.status('dizzy', 2000);
      return;
    }

    /* ── words and tabs ── */
    case 'letter-kick': {
// a heading is as wide as the page; what counts is where its words are
      const words = (h: { el: HTMLElement; box: Box }) => { const r = document.createRange(); r.selectNodeContents(h.el); const q = r.getBoundingClientRect?.(); return q && q.width ? { el: h.el, box: { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width, h: q.height } } : h; };
      const heads = p.seen('.view.on h1, .view.on h2, .view.on .arch-title, .view.on .at-title, .oc-name, h1, h2', 14).map(words).filter(h => { if (h.box.w <= 50 || h.box.y >= H * 0.72) return false; const top = document.elementFromPoint?.(h.box.x, h.box.y); return !top || h.el.contains(top) || top.contains(h.el); }), h = heads[Math.floor(p.rnd() * heads.length)]; if (!h) return p.play('emotion-curious').then(() => undefined);
      // from the floor, head first, like a block in an old game: every jump knocks a few letters out
      const L0 = Math.max(cx(p, 0), h.box.x - h.box.w / 2), x = (i: number) => cx(p, L0 + h.box.w * (0.17 + 0.33 * i)), y = floor(p), d: 1 | -1 = p.here().x < h.box.x ? 1 : -1, order = d > 0 ? [0, 1, 2] : [2, 1, 0], up = y - (h.box.y + h.box.h / 2 + tall(p.c, S)); if (up < 30) return p.play('emotion-curious').then(() => undefined);
      if (!await p.go({ x: x(order[0]), y })) return; p.pose('idle-look-up'); if (!await p.wait(600)) return;
      const L = art.letters(h.el); if (!L.length) return p.play('emotion-curious').then(() => undefined); art.hide(h.el, 20_000);
      const flying: { i: number; x: number; y: number; vx: number; vy: number; r: number; vr: number; still: boolean }[] = [], out = new Set<number>(), ground = y - 10, put = (f: (typeof flying)[number]) => { L[f.i].el.style.transform = `translate(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px) rotate(${f.r.toFixed(1)}deg)`; };
      const tumble = (dt: number) => { for (const f of flying) { if (f.still) continue; f.vy += 1850 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; const low = ground - L[f.i].box.y; if (f.y > low) { f.y = low; if (f.vy > 130) { f.vy *= -0.42; f.vx *= 0.6; f.vr *= 0.5; } else { f.vy = f.vx = f.vr = 0; f.still = true; } } put(f); } };
      for (const [n, k] of order.entries()) {
        const from = p.here(), to = x(k); p.face(d); if (n === 0 ? !await p.play('leap-crouch') : !await p.drive((t, dt) => { tumble(dt); return t > 0.12 ? null : from; }, { legs: true })) return; p.pose('leap-air');
        let yy = 0, v = Math.sqrt(2 * 1850 * up), hit = false; const rise = v / 1850;
        if (!await p.drive((t, dt) => {
          tumble(dt); v -= 1850 * dt; yy += v * dt;
          if (!hit && (yy >= up - 6 || v < 40)) { hit = true; v = Math.min(v, -90); art.quake(4); const lo = L0 + h.box.w * (k / 3) - 2, hi = L0 + h.box.w * ((k + 1) / 3) + 2; L.forEach((l, i) => { if (out.has(i) || l.box.x < lo || l.box.x > hi) return; out.add(i); flying.push({ i, x: 0, y: 0, vx: (l.box.x - to) * 3 + (p.rnd() - 0.5) * 160, vy: -(200 + p.rnd() * 260), r: 0, vr: (p.rnd() - 0.5) * 800, still: false }); }); art.bits(to, h.box.y + h.box.h / 2, 5, 'star'); }
          if (yy <= 0 && t > 0.1) return null; return { x: lerp(from.x, to, sm(t / Math.max(0.3, rise * 0.9))), y: y - Math.max(0, yy) };
        })) return; art.bits(to, y, 3); if (n === 0) say();
      }
      p.pose('leap-land'); const end = { ...p.here(), y, rot: 0 }; if (!await p.drive((t, dt) => { tumble(dt); return t > 1.1 ? null : end; }, { legs: true })) return; p.pose('emotion-guilty'); if (!await p.drive((t, dt) => { tumble(dt); return t > 1 ? null : end; }, { legs: true })) return;
      // and every one of them goes back where it was
      L.forEach((_, i) => { if (!out.has(i)) flying.push({ i, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, still: true }); }); const from = flying.map(f => ({ ...f, r: ((f.r % 360) + 540) % 360 - 180 })); p.pose('guide-point-up');
      if (!await p.drive(t => { let busy = false; from.forEach((f, j) => { const k = Math.min(1, Math.max(0, (t - j * 0.06) / 0.8)); if (k < 1) busy = true; const u = sm(k); put({ ...f, x: f.x * (1 - u), y: f.y * (1 - u) - (f.y ? Math.sin(k * Math.PI) * 46 : 0), r: f.r * (1 - u) }); }); return busy ? end : null; }, { legs: true })) return;
      L.forEach(l => art.drop(l.el)); art.show(h.el); await p.play('emotion-relieved');
      return;
    }
    case 'tab-swing': {
      // the tabs when they are out, else any row of things high enough to throw a rope over
      const bars = rows(p.seen('.topbar [role="tab"], [role="tab"], .chip, .view.on button, nav button', 60)).filter(r => { const low = r[0].box.y + r[0].box.h / 2; return low > 14 && low < H * 0.4 && r[0].box.h < 70; }).sort((a, b) => a[0].box.y - b[0].box.y || b.length - a.length);
      const tabs = bars[0]; if (!tabs) return p.play('emotion-curious').then(() => undefined);
      const d: 1 | -1 = p.here().x < tabs[Math.floor(tabs.length / 2)].box.x ? 1 : -1; if (d < 0) tabs.reverse(); const first = tabs[0].box.x;
      if (!await p.go({ x: cx(p, first - d * 130), y: floor(p) })) return; p.face(d); if (!await p.take('rope')) return; say(); let last = -1;
      // the rope goes round one tab after another
      const done = await swingBy(p, 'crew-rope', d, 7, x => { const i = tabs.findIndex((t, j) => j > last && (t.box.x - x) * d > 70); if (i < 0) return null; last = i; const b = tabs[i].box; return { x: b.x, y: b.y + b.h / 2, el: tabs[i].el }; }, false);
      if (done) await p.play('cheer-two-arm');
      return;
    }

    /* ── the workspace ── */
    case 'item-parkour': {
      const s: Pt[] = p.things.map(t => ({ x: cx(p, t.x), y: t.y - t.h * 0.26 })).sort((a, b) => a.x - b.x); if (s.length < 2) return p.play('jump-spin').then(() => undefined);
      if (Math.abs(p.here().x - s[0].x) > Math.abs(p.here().x - s[s.length - 1].x)) s.reverse(); say();
      const els = p.seen('.wb-body', 30);
      for (const [i, q] of s.slice(0, 7).entries()) {
        if (!await p.leap(q, { clear: i % 2 ? 40 : 78, quick: i > 0 })) return;
        const el = els.sort((a, b) => Math.hypot(a.box.x - q.x, a.box.y - q.y) - Math.hypot(b.box.x - q.x, b.box.y - q.y))[0]; if (el) art.wobble(el.el, 'press'); art.bits(q.x, q.y, 2);
      }
      if (await p.leap({ x: cx(p, p.here().x + 120), y: floor(p) }, { clear: 90, quick: true })) await p.play('cheer-victory-pose');
      return;
    }
    case 'item-tow': return lasso(p, say);
    case 'burrow': case 'sand-drawing': case 'pebble': case 'stargaze': case 'nap': case 'field-study': case 'high-five': case 'dust-off': case 'spring-tour': case 'hover-study': return runScene(id, p, say);
    case 'balloon': case 'bubble-ride': case 'moon-hop': case 'string-lift': case 'jelly-swim': return roomToFloat(p) ? runFloat(id, p, say) : runScene('dust-off', p, () => p.say(trickOf('dust-off')!.say[p.c]));

    /* ── the graph ── */
    case 'graph-swing': {
      const marks = p.seen('#v-graph [class*="tags"] b, #v-graph [class*="tags"] svg', 60).map(m => ({ x: m.box.x - m.box.w / 2, y: m.box.y })).filter(m => m.y < H * 0.5 && m.y > 16), d: 1 | -1 = p.here().x < W / 2 ? 1 : -1; if (p.here().y < floor(p) - 20 && !await p.leap({ x: p.here().x, y: floor(p) })) return;
      p.face(d); if (!await p.take('spool')) return; say();
      const done = await swingBy(p, 'crew-thread', d, 5, (x, y, dd) => { const w = { x: x + dd * 180, y: Math.max(24, y - 260) }; return marks.filter(q => (q.x - x) * dd > 60 && (q.x - x) * dd < W * 0.4 && q.y < y - 90).sort((u, v) => Math.hypot(u.x - w.x, u.y - w.y) - Math.hypot(v.x - w.x, v.y - w.y))[0] ?? { x: Math.max(30, Math.min(W - 30, w.x)), y: 0 }; }, true);
      if (done) await p.play('cheer-two-arm');
      return;
    }
    case 'graph-stars': {
      const all = p.seen('#v-graph [class*="tags"] b, #v-graph [class*="tags"] svg', 60).map(m => ({ x: m.box.x, y: m.box.y })), pts: Pt[] = [];
      const c = { x: W * (0.4 + p.rnd() * 0.25), y: H * 0.42 }, R = Math.min(W, H) * 0.27, n = 7;
      // the nearest finds to a rough ring; the sky fills in what is missing
      for (let i = 0; i < n; i++) { const g = (i / n) * 6.28 - 1.57, w = { x: c.x + Math.cos(g) * R * (i % 2 ? 0.55 : 1.2), y: c.y + Math.sin(g) * R * (i % 2 ? 0.55 : 1) }, m = all.filter(q => !pts.includes(q)).sort((u, v) => Math.hypot(u.x - w.x, u.y - w.y) - Math.hypot(v.x - w.x, v.y - w.y))[0]; pts.push(m && Math.hypot(m.x - w.x, m.y - w.y) < 70 ? m : w); }
      const s = art.sheet('crew-stars'); const star = (q: Pt) => { art.draw(s, 'circle', { cx: q.x, cy: q.y, r: 4.5 }); art.ring(q.x, q.y, 34, 1); };
      if (!await p.leap({ x: pts[0].x, y: pts[0].y + S * 0.5 }, { hang: true })) return; star(pts[0]); p.pose('move-flight-glide'); say();
      for (let i = 1; i <= n; i++) {
        const a = pts[i - 1], b = pts[i % n], l = art.draw(s, 'path', {}), dur = 0.2 + Math.hypot(b.x - a.x, b.y - a.y) / 900; p.face(b.x > a.x ? 1 : -1);
        if (!await p.drive(t => { const k = Math.min(1, t / dur), e = sm(k); if (t > dur + 0.05) return null; const x = lerp(a.x, b.x, e), y = lerp(a.y, b.y, e); l.setAttribute('d', `M${a.x} ${a.y} L${x} ${y}`); return { x, y: y + S * 0.5, rot: (b.x - a.x) * 0.04 }; })) return;
        if (i < n) star(b);
      }
      s.classList.add('on'); p.pose('cheer-victory-pose'); if (!await p.wait(1900)) return; void art.fade(s, 1100);
      await p.leap({ x: cx(p, p.here().x), y: floor(p) }, { clear: 40 });
      return;
    }

    /* ── the archive ── */
    case 'card-flip': case 'card-domino': {
      const all = rows(p.seen('.arch-grid .card', 90, true)).filter(r => r[0].box.y - r[0].box.h / 2 > S * 0.6), row = all[Math.floor(p.rnd() * all.length)]; if (!row) return p.play('emotion-curious').then(() => undefined);
      const d: 1 | -1 = p.here().x < W / 2 ? 1 : -1; if (d < 0) row.reverse(); const top = row[0].box.y - row[0].box.h / 2 + 4, x0 = cx(p, row[0].box.x - d * row[0].box.w * 0.3);
      if (!await p.leap({ x: x0, y: Math.max(S + 8, top) })) return; p.face(d);
      if (id === 'card-domino') {
        p.pose('emotion-scheming'); if (!await p.wait(700)) return; p.pose('push-heave'); if (!await p.wait(420)) return; say();
        row.forEach((c, i) => art.wobble(c.el, 'topple', d, i * 95)); for (let r = 1; r < all.length; r++) all[(all.indexOf(row) + r) % all.length]?.forEach((c, i) => art.wobble(c.el, 'topple', d, 500 * r + i * 70));
        if (await p.play('emote-laugh')) await p.play('cheer-applause');
      } else {
        say(); p.pose('walk-hurry'); const x1 = cx(p, row[row.length - 1].box.x), done = new Set<number>(), run = Math.max(1, Math.abs(x1 - x0) / 300), y = p.here().y; let last = 0;
        if (!await p.drive(t => { const k = t / run; if (k > 1) return null; const x = lerp(x0, x1, k); if (t - last > 0.7) { last = t; p.pose('walk-hurry'); } row.forEach((c, i) => { if (!done.has(i) && (d > 0 ? c.box.x < x + 8 : c.box.x > x - 8)) { done.add(i); art.wobble(c.el, 'flip', d); } }); return { x, y: y - Math.abs(Math.sin(t * 12)) * 7 }; }, { legs: true })) return;
        await p.play('jump-spin');
      }
      return;
    }
    case 'card-peek': {
      const cards = p.seen('.arch-grid .card', 60, true).filter(c => c.box.y - c.box.h / 2 > S && c.box.w > S * 0.7); if (cards.length < 2) return p.play('emotion-curious').then(() => undefined);
      const one = () => cards[Math.floor(p.rnd() * cards.length)]; let c = one(), top = c.box.y - c.box.h / 2;
      if (!await p.leap({ x: c.box.x, y: top + 2 })) return; const down = (x: number, y: number) => p.drive(t => (t > 0.3 ? null : { x, y: y + S * sm(t / 0.28), cut: y }));
      if (!await down(c.box.x, top)) return;
      for (let i = 0; i < 4; i++) {
        c = one(); top = c.box.y - c.box.h / 2; const x = c.box.x, y = top, last = i === 3, high = last ? 1 : 0.5 + p.rnd() * 0.2; p.pose(['idle-look-left', 'idle-look-right', 'idle-blink-double', 'cheer-two-arm'][i]);
        if (!await p.drive(t => (t > 0.35 ? null : { x, y: y + S, cut: y }))) return; art.wobble(c.el, 'bump'); if (i === 2) say();
        if (!await p.drive(t => (t > (last ? 0.3 : 1.25) ? null : { x, y: y + S * (1 - high * (sm(t / 0.16) - (last ? 0 : sm((t - 1.02) / 0.2)))), cut: y }))) return;
      }
      if (await p.play('emote-laugh')) await p.leap({ x: cx(p, c.box.x), y: floor(p) }, { clear: 40 });
      return;
    }

    /* ── the road of time ── */
    case 'time-ride': {
      const near = (sel: string) => p.seen(sel, 40).filter(c => c.box.w > 46 && c.box.y - c.box.h / 2 > S * 0.8), whole = near('#v-time button[data-id]'), cards = whole.length ? whole : near('#v-time button[data-id] > span'), c = cards.sort((a, b) => b.box.w - a.box.w)[Math.floor(p.rnd() * Math.min(4, cards.length))]; if (!c) return p.play('emotion-curious').then(() => undefined);
      const top = () => { const r = c.el.getBoundingClientRect(); return c.el.isConnected && r.width > 24 && r.top > 0 && r.top < H && r.left < W && r.right > 0 && (c.el.checkVisibility?.({ opacityProperty: true }) ?? true) ? { x: r.left + r.width / 2, y: r.top + 5, w: r.width } : null; };
      const a = top(); if (!a) return p.play('emotion-curious').then(() => undefined); // the card is on its way too: it jumps for where the card is, not where it was
      p.face(a.x > p.here().x ? 1 : -1); if (!await p.play('leap-crouch')) return; p.pose('leap-air'); const a0 = p.here(), T = 0.5 + Math.hypot(a.x - a0.x, a.y - a0.y) / 1300; let aim = a; if (!await p.drive(t => { const k = t / T; aim = top() ?? aim; return k > 1 ? null : hop(a0, aim, 90 + Math.max(0, a0.y - aim.y) * 0.25, k); })) return; p.pose('leap-land');
      say(); let lost = false, was = top() ?? aim, wind = 0, next = 0.6;
      const ok = await p.drive((t, dt) => { const q = top(); if (!q) { lost = true; return null; } if (t > 7.5) return null; const v = (q.x - was.x) / Math.max(0.001, dt); was = q; wind = lerp(wind, Math.max(-22, Math.min(22, -v / 26)), 0.15); if (t > next) { next += 1.9; p.pose(Math.abs(v) > 60 ? 'globe-scramble' : p.rnd() < 0.5 ? 'guide-wave-over' : 'idle-look-left'); } return { x: q.x, y: q.y, rot: wind }; });
      if (!ok) return; await p.leap({ x: cx(p, was.x), y: floor(p) }, { clear: lost ? 0 : 60, splat: lost });
      return;
    }
    case 'time-horizon': {
      const far = { x: W * 0.5, y: H * 0.47 }; if (!await p.go({ x: W * 0.5, y: floor(p) })) return; const a = p.here(); say(); p.pose('walk-hurry'); let last = 0; p.spin(500);
      // the farther off, the slower it seems to go
      const run = (out: boolean) => p.drive(t => { const u = t / 2.6; if (u > 1) return null; const z = out ? 1 + 14 * u : 15 - 14 * u, k = 1 / z; if (t - last > 0.62) { last = t; p.pose('walk-hurry'); } return { x: lerp(far.x, a.x, k) + Math.sin(z * 0.9) * 34 * (1 - k) * k * 4, y: lerp(far.y, a.y, k), sx: Math.max(0.07, k) }; }, { legs: true });
      if (!await run(true)) return; last = 0; if (!await p.drive(t => (t > 0.9 ? null : { ...far, y: far.y, sx: 0.07, o: 1 - sm(t / 0.3) + sm((t - 0.6) / 0.3) }))) return; last = 0;
      if (!await run(false)) return; p.spin(0); art.bits(a.x, a.y, 8); await p.play('walk-stop-skid'); await p.play('emotion-awe');
      return;
    }

    /* ── the museum ── */
    case 'museum-statue': {
      const x = cx(p, W * (0.2 + p.rnd() * 0.6)), y = floor(p), h = 46; if (!await p.go({ x, y })) return;
      const base = art.div('crew-plinth', `left:${x - 48}px;top:${y - h + 6}px`), plate = art.div('crew-plate', ''); base.appendChild(plate); plate.textContent = `${{ kip: 'Kip', vex: 'Vex', orra: 'Orra' }[p.c]}, today. Bronze and nerve.`;
      void art.fly(base, [{ transform: 'translateY(60px)' }, { transform: 'none' }], 520); p.pose('cheer-victory-pose');
      if (!await p.drive(t => (t > 0.52 ? null : { x, y: y - (h - 4) * sm(t / 0.52) }))) return; if (!await p.wait(620)) return;
      p.filter('grayscale(1) contrast(1.05) brightness(1.12)'); say(); const at = { x, y: y - h + 4 };
      if (!await p.drive(t => { if (t > 4.6) return null; const q = p.pointer(), near = q && Math.hypot(q.x - x, q.y - (at.y - S / 2)) < S * 0.8; return near && t > 1 ? null : at; })) return;
      // a tickle in the nose gives it away
      p.filter(''); p.pose('idle-startle-ready'); art.bits(x, at.y - S * 0.4, 8); await p.wait(500); void art.fly(base, [{ transform: 'none' }, { transform: 'translateY(70px)', opacity: 0 }], 600);
      await p.leap({ x: cx(p, x + S * 1.3), y }, { clear: 40 }); art.drop(base);
      return;
    }
    case 'museum-lasers': {
      const d: 1 | -1 = p.here().x < W / 2 ? 1 : -1, y = floor(p), a = { x: d > 0 ? W * 0.12 : W * 0.88, y }; if (!await p.go(a)) return;
      const s = art.sheet('crew-laser'), n = 5, xs = Array.from({ length: n }, (_, i) => a.x + d * W * (0.14 + i * 0.135)), beams = xs.map(() => art.draw(s, 'line', {})); say();
      const aim = (t: number) => beams.forEach((b, i) => { const k = Math.sin(t * 1.1 + i * 1.7) * 60, set = { x1: xs[i] + k, y1: 0, x2: xs[i] - k * 0.4, y2: H }; for (const q in set) b.setAttribute(q, String(set[q as keyof typeof set])); }); aim(0); void art.fly(s, [{ opacity: 0 }, { opacity: 1 }], 500);
      p.face(d); let clock = 0; const tick = (dt: number) => { clock += dt; aim(clock); };
      const caught = p.rnd() < 0.4 ? 3 : -1;
      for (let i = 0; i < n; i++) {
        const from = p.here(), stop = { x: xs[i] - d * S * 0.62, y }, over = { x: xs[i] + d * S * 0.62, y }; p.pose('walk-sneak'); const walk = Math.max(0.2, Math.abs(stop.x - from.x) / 150);
        if (!await p.drive((t, dt) => { tick(dt); return t > walk ? null : { x: lerp(from.x, stop.x, t / walk), y }; }, { legs: true })) return;
        p.pose(['jump-spin', 'leap-air', 'jump-tuck'][i % 3]); if (!await p.drive((t, dt) => { tick(dt); const k = t / 0.62; return k > 1 ? null : { ...hop(stop, over, 78, k), rot: i % 2 ? d * 360 * sm(k) : 0 }; })) return;
        if (i === caught) { s.classList.add('caught'); p.pose('idle-startle-ready'); art.quake(3); if (!await p.drive((t, dt) => { tick(dt); return t > 0.7 ? null : { ...over }; })) return; void art.fade(s, 400); await p.walk({ x: cx(p, d > 0 ? W : 0), y }, 460); await p.play('emotion-relieved'); return; }
      }
      void art.fade(s, 500); await p.play('prank-tiny-victory-dance');
      return;
    }
    case 'museum-portrait': {
      const x = cx(p, W * (0.25 + p.rnd() * 0.5)), y = H * 0.62, fw = S * 1.7, top = y - S * 1.35, f = art.div('crew-frame', `left:${x - S * 0.85}px;top:${top}px;width:${fw}px;height:${S * 1.6}px`), cord = art.sheet('crew-cord'), string = art.draw(cord, 'path', {}); f.style.zIndex = '-1'; cord.style.zIndex = '-1';
      // an empty frame is let down on its cord, and it gets in
      const hang = (dy: number) => { f.style.translate = `0 ${dy}px`; string.setAttribute('d', `M${x - fw * 0.36} ${top + dy} L${x} ${Math.min(0, top - 60 + dy)} L${x + fw * 0.36} ${top + dy}`); };
      if (!await p.drive(t => { const k = sm(t / 0.9); hang(-(1 - k) * (y + 60)); f.style.rotate = `${(Math.sin(t * 11) * 3 * Math.exp(-t * 2)).toFixed(2)}deg`; return t > 1.3 ? null : p.here(); }, { legs: true })) return;
      if (!await p.leap({ x, y: y + 4 }, { hang: true })) return; say();
      const sill = (t: number) => { const r = 2.6 * Math.sin(t * 5) * Math.exp(-t * 1.2); f.style.rotate = `${r.toFixed(2)}deg`; return { x, y: y + 4, rot: r }; }, poses = ['guide-think-pose', 'cheer-victory-pose', 'silly-funny-faces']; let n = -1;
      if (!await p.drive(t => { const i = Math.floor(t / 1.25); if (i > 2) return null; if (i !== n) { n = i; p.pose(poses[i]); } return sill(t); })) return;
      // the cord gives way, one side first
      p.pose('idle-look-up'); if (!await p.drive(t => { if (t > 0.7) return null; const r = 14 * sm(t / 0.4) + Math.sin(t * 20) * 2; f.style.rotate = `${r}deg`; string.setAttribute('d', `M${x + fw * 0.36} ${top + 14} L${x} 0`); return { x, y: y + 4, rot: r * 0.8 }; })) return; cord.remove();
      const drop = H - top + 60; void art.fly(f, Array.from({ length: 13 }, (_, i) => ({ transform: `translateY(${(drop * (i / 12) ** 2).toFixed(1)}px)` })), Math.sqrt((2 * drop) / 1850) * 1000, 0, 'linear'); if (await p.leap({ x, y: floor(p) }, { clear: 0, splat: true })) art.quake(5); art.drop(f);
      return;
    }

    /* ── the Earth ── */
    case 'earth-moon': {
      const e = p.earth(); if (!e || e.scene === 'ground') return p.play('emotion-curious').then(() => undefined);
      const a = p.here(), R0 = Math.max(e.r * 1.32, S * 1.6), ry = Math.min(R0 * 0.3, 120); let q = e, last = 0;
      const start = { x: e.cx - R0, y: e.cy + S / 2 }; if (!await p.play('leap-crouch')) return; p.pose('move-flight-glide');
      if (!await p.fly([a, { x: lerp(a.x, start.x, 0.35), y: Math.min(a.y, start.y) - 40 }, { x: start.x - 12, y: start.y - 60 }, start], 420)) return; say(); p.pose('space-drift');
      const ok = await p.drive(t => {
        q = p.earth() ?? q; if (!p.earth() || q.scene === 'ground') return null; if (t > 12) return null; if (t - last > 3) { last = t; p.pose('space-drift'); }
        const R = Math.max(q.r * 1.32, S * 1.6), turn = 1.05 * (t - 0.9 * (1 - Math.exp(-t / 0.9))), g = Math.PI - turn, z = Math.sin(g), x = q.cx + Math.cos(g) * R, y = q.cy + z * ry, behind = z < 0 && Math.hypot(x - q.cx, y - q.cy) < q.r * 0.985;
        return { x, y: y + S / 2, rot: turn * 25, sx: 1 - 0.2 * sm(t / 1.2) + z * 0.24, o: behind ? 0 : 1 };
      });
      if (ok) await p.leap({ x: cx(p, p.here().x), y: floor(p) });
      return;
    }
    case 'earth-meteor': {
      const e = p.earth(), a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1; if (!e || e.scene === 'space') return p.play('jump-spin').then(() => undefined);
      if (!await p.play('leap-crouch')) return; p.pose('move-flight-glide'); if (!await p.drive(t => (t > 0.95 ? null : { x: a.x, y: a.y - (a.y + S * 1.2) * (t / 0.95) ** 2.2 }))) return;
      const room = e.scene === 'globe' ? headroom(e, S) : 0, th = d * (room + 0.18), hit = e.scene === 'globe' ? { x: e.cx + e.r * Math.sin(th), y: e.cy - e.r * Math.cos(th), rot: th * 57 } : { x: W * 0.5, y: H * 0.84, rot: 0 }, from = { x: hit.x + d * W * 0.55, y: -S * 1.4 };
      if (!await p.drive(t => (t > 0.5 ? null : { x: from.x, y: from.y, o: 0 }))) return; p.status('burning', 3400); p.pose('fall-forward-safe'); say(); p.face(-d as 1 | -1); let last = 0;
      if (!await p.drive(t => { const k = t / 0.85; if (k > 1) return null; const u = k * k * 0.5 + k * 0.5, x = lerp(from.x, hit.x, u), y = lerp(from.y, hit.y, u); if (t - last > 0.03) { last = t; art.ghost(x, y, 40 * d, 420, 0.34); art.bits(x, y - S * 0.4, 1, 'star'); } return { x, y, rot: -d * 40 + t * 90, o: 1 }; })) return;
      art.ring(hit.x, hit.y, 190, e.scene === 'globe' ? 0.7 : 0.3); art.bits(hit.x, hit.y, 18); p.quake(12); p.status('sooty', 4200); p.pose('leap-splat'); if (!await p.drive(t => (t > 1.4 ? null : { ...hit }))) return;
      p.pose('silly-shake-head'); if (!await p.drive(t => (t > 1.2 ? null : { ...hit }))) return; await p.leap({ x: cx(p, hit.x - d * 90), y: floor(p) }, { clear: 40 });
      return;
    }
    /* ── really stuck ── */
    case 'stuck-floor': {
      const y = floor(p), a0 = p.here(), x = clear(p, a0.x), sink = S * (p.c === 'kip' ? 0.3 : p.c === 'vex' ? 0.5 : 0.42);
      if (!await p.go({ x, y })) return; if (!await p.leap({ x, y: y }, { clear: Math.min(H * 0.34, 230), hang: true })) return;
      // straight through, up to the middle
      const s = art.sheet('crew-crack crew-floor'), hole = art.draw(s, 'ellipse', { cx: x, cy: y - 2, rx: S * 0.44, ry: S * 0.1, class: 'hole' }); s.style.zIndex = '-1';
      for (let i = 0; i < 9; i++) { const g = Math.PI * (1 + (i + 0.5) / 9), l = S * (0.6 + p.rnd() * 0.7); art.draw(s, 'path', { d: `M${x + Math.cos(g) * S * 0.42} ${y - 2} l${Math.cos(g) * l * 0.6} ${Math.sin(g) * l * 0.12} l${Math.cos(g) * l * 0.5} ${Math.sin(g) * l * 0.05 - 3}` }); }
      art.quake(9); art.ring(x, y, 120); art.bits(x, y, 12); say();
      const how = await stuck(p, 3, 'stuck-tug', (t, tug, left) => ({ x: x + Math.sin(t * 15) * 1.2, y: y + sink * sm(t / 0.12) - ((3 - left) * S * 0.09 + tug * S * 0.16) * sm(t / 0.12), rot: Math.sin(t * 5) * 5 + Math.sin(tug * 9) * 7 * tug, cut: y - 2 })); if (how === 'cut') return;
      p.pose('leap-air'); if (!await p.drive(t => { const yy = y + sink * 0.7 - 760 * t + 925 * t * t; return t > 0.3 && yy > y - 30 ? null : { ...about(x + t * 60, yy - S / 2, 360 * sm(t / 0.75), S), cut: t < 0.12 ? y - 2 : undefined }; })) return;
      art.bits(x, y, 10); void art.fly(hole, [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], 500); void art.fade(s, 900);
      if (await p.leap({ x: cx(p, x + 110), y }, { clear: 0 })) await p.play(how === 'freed' ? 'item-hug' : 'emotion-relieved');
      return;
    }
    case 'stuck-bubble': {
      const y = floor(p); if (!await p.go({ x: clear(p, p.here().x), y })) return; const a = p.here(), R = S * 0.68;
      p.pose('bubble-blow'); if (!await p.wait(900)) return; const ball = art.div('crew-bubble-ball', `width:${R * 2}px;height:${R * 2}px`), put = (x: number, yy: number, k: number, wob: number) => { ball.style.transform = `translate(${(x - R).toFixed(1)}px,${(yy - R).toFixed(1)}px) scale(${(k * (1 + wob)).toFixed(3)},${(k * (1 - wob)).toFixed(3)})`; };
      // it grows out of its mouth until it has swallowed it
      if (!await p.drive(t => { const k = sm(t / 1.5); put(a.x, lerp(y - S * 0.32, y - S * 0.46, k), Math.max(0.04, k), Math.sin(t * 11) * 0.05 * k); return t > 1.6 ? null : a; }, { legs: true })) return;
      say(); p.pose('space-drift'); const top = Math.max(S * 1.9, H * 0.3), x1 = clear(p, a.x + (a.x < W / 2 ? 1 : -1) * W * 0.16);
      const how = await stuck(p, 1, 'space-drift', (t, tug) => { const k = sm(t / 6), x = lerp(a.x, x1, k) + Math.sin(t * 0.9) * 26 * Math.min(1, t), yy = lerp(y, top + S * 0.46, k) + Math.sin(t * 1.5) * 9 * Math.min(1, t); put(x, yy - S * 0.46, 1 + tug * 0.12, Math.sin(t * 4) * 0.025 + tug * 0.1); return about(x, yy - S * 0.46, Math.sin(t * 0.8) * 24 * Math.min(1, t / 2), S); }, 16);
      const h = p.here(); void art.fly(ball, [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '1.35' }], 130); art.bits(h.x, h.y - S * 0.46, 14); art.ring(h.x, h.y - S * 0.46, 90, 1); if (how === 'cut') return;
      p.pose('idle-startle-ready'); if (!await p.drive(t => (t > 0.22 ? null : { ...h }))) return; // a moment of nothing under it
      if (await p.leap({ x: h.x, y }, { clear: 0, splat: true })) { art.quake(5); await p.play(how === 'freed' ? 'emote-laugh' : 'silly-shake-head'); }
      return;
    }
    case 'stuck-edge': {
      const a0 = p.here(), d: 1 | -1 = -1, y = floor(p); if (a0.x < W * 0.3 ? !await p.go({ x: W * 0.42, y }) : a0.y < y - 20 && !await p.leap({ x: a0.x, y })) return; p.face(d); if (!await p.play('leap-crouch')) return;
      const x0 = p.here().x, edge = d > 0 ? W : 0, jam = edge - d * S * 0.12; let x = x0, v = 0; p.pose('walk-hurry');
      if (!await p.drive((_t, dt) => { v = Math.min(760, v + 1500 * dt); x += d * v * dt; return (jam - x) * d <= 0 ? null : { x, y, rot: d * Math.min(9, v / 80) }; }, { legs: true })) return;
      art.quake(8); art.slit(d > 0 ? 'right' : 'left', y - S / 2); art.bits(jam, y - S * 0.4, 9); say();
      // half of it is outside; the half with the legs is not
      const how = await stuck(p, 3, 'stuck-legs', (t, tug, left) => ({ x: jam - d * ((3 - left) * S * 0.08 + tug * S * 0.14), y: y - S * 0.06 - Math.abs(Math.sin(t * 9)) * 3, rot: d * (12 + Math.sin(t * 8) * 4) - d * tug * 16, sx: 1 + tug * 0.22, sy: 1 - tug * 0.12 })); if (how === 'cut') return;
      p.pose('leap-air'); const h = p.here(); if (!await p.drive(t => (t > 0.46 ? null : about(h.x - d * 520 * t, h.y - S / 2 - 420 * t + 925 * t * t, -d * 360 * sm(t / 0.46), S)))) return;
      if (await p.leap({ x: cx(p, p.here().x - d * 120), y }, { splat: true })) await p.play(how === 'freed' ? 'guide-wave-over' : 'emotion-embarrassed');
      return;
    }
    case 'item-inside': {
      const t = p.things.filter(q => q.material !== 'hot')[0] && p.things[Math.floor(p.rnd() * p.things.length)]; if (!t) return;
      const side: 1 | -1 = p.here().x < t.x ? -1 : 1; if (!await p.go({ x: cx(p, t.x + side * S * 1.5), y: floor(p) })) return; p.face(side < 0 ? 1 : -1);
      p.pose('idle-curious-cock'); if (!await p.wait(700)) return; const el = p.seen('.wb-body', 40).sort((a, b) => Math.hypot(a.box.x - t.x, a.box.y - t.y) - Math.hypot(b.box.x - t.x, b.box.y - t.y))[0]?.el, a = p.here(); if (!await p.play('leap-crouch')) return; p.pose('leap-air');
      // head first, shrinking into it
      if (!await p.drive(u => { const k = u / (0.5 + Math.max(0, a.y - t.y) / 1100); if (k > 1) return null; const q = hop(a, { x: t.x, y: t.y + S * 0.12 }, 88 + Math.max(0, a.y - t.y) * 0.3, k); return { ...about(q.x, q.y - S / 2 * (1 - k), -side * 200 * sm(k), S * (1 - 0.86 * sm((k - 0.5) / 0.5))), sx: 1 - 0.86 * sm((k - 0.5) / 0.5), o: k > 0.92 ? 1 - (k - 0.92) / 0.08 : 1 }; })) return;
      const g = p.grab(t); if (el) art.wobble(el, 'bump'); art.bits(t.x, t.y, 7); if (!g) { await p.drive(u => (u > 0.1 ? null : { x: t.x, y: t.y + S * 0.3 })); return p.play('silly-shake-head').then(() => undefined); }
      say(); const o = g.at(); let from = 0, hopAt = 0.9, gone = false, x = o.x, dir: 1 | -1 = x < W / 2 ? 1 : -1;
      // now the piece has a crab in it: it hops about, and its owner can be shaken out
      const how = await stuck(p, 3, 'stuck-tug', (u, tug) => {
        if (u > hopAt + 0.42) { hopAt = u + 0.35 + p.rnd() * 0.8; from = x; if (x > W * 0.78) dir = -1; else if (x < W * 0.3) dir = 1; if (el) art.wobble(el, 'press'); }
        const k = Math.min(1, Math.max(0, (u - hopAt) / 0.42)); if (k > 0 && k < 1) x = (from || o.x) + dir * 34 * k; const yy = o.y - 4 * 26 * k * (1 - k) - tug * 10; if (!gone && !g.move(x + Math.sin(u * 30) * 1.4 * (k ? 0 : 1), yy)) gone = true; return { x, y: yy + S * 0.5, sx: 0.5, o: 0 };
      }, 14);
      g.drop(); if (how === 'cut') return; const h = { x, y: o.y + S * 0.12 }; art.bits(x, o.y, 12); art.ring(x, o.y, 70, 1); if (el) art.wobble(el, 'side', dir); p.pose('leap-air');
      if (!await p.drive(u => { const k = u / 0.4; return k > 1 ? null : { ...about(h.x + side * 150 * u, h.y - S / 2 * sm(k * 1.3) - 640 * u + 925 * u * u, side * 360 * sm(k), S), sx: 0.14 + 0.86 * sm(k * 1.3) }; })) return;
      if (await p.leap({ x: cx(p, h.x + side * 130), y: floor(p) })) await p.play(how === 'freed' ? 'cheer-two-arm' : 'silly-shake-head');
      return;
    }
    case 'card-trapped': {
      const cards = p.seen('.arch-grid .card', 60, true).filter(c => c.box.y - c.box.h / 2 > S * 0.7 && c.box.h > S * 0.7), c = cards[Math.floor(p.rnd() * cards.length)]; if (!c) return p.play('emotion-curious').then(() => undefined);
      const top = c.box.y - c.box.h / 2, mid = { x: c.box.x, y: Math.min(H - 6, top + Math.min(c.box.h * 0.82, S * 1.05)) }; if (!await p.leap({ x: c.box.x, y: top + 3 })) return; p.pose('idle-look-down'); if (!await p.wait(600)) return;
      // the card opens like a page and takes it in
      art.wobble(c.el, 'flip', 1); p.pose('leap-air'); if (!await p.drive(t => { const k = sm(t / 0.5); return t > 0.52 ? null : { x: c.box.x, y: lerp(top + 3, mid.y, k), sx: Math.abs(Math.cos(k * 1.5)) * 0.9 + 0.06, sy: 1 - 0.3 * k }; })) return;
      p.filter('grayscale(1) contrast(1.4) brightness(1.25) opacity(.86)'); art.bits(mid.x, mid.y - S * 0.4, 5); say(); const k = 0.7, reach = Math.max(6, c.box.w / 2 - S * 0.36);
      const how = await stuck(p, 2, 'walk-sneak', (t, tug) => { const r = c.el.getBoundingClientRect(), x = r.left + r.width / 2 + Math.sin(t * 0.9) * reach; return { x: x + Math.sin(tug * 20) * 4 * tug, y: Math.min(H - 6, r.top + (mid.y - top)), sx: k + tug * 0.12, rot: Math.sin(t * 6) * 3 }; }, 15);
      p.filter(''); if (how === 'cut') return; art.wobble(c.el, 'bump'); const h = p.here(); art.ring(h.x, h.y - S * 0.3, 70, 1); p.pose('leap-air');
      if (!await p.drive(t => { const u = t / 0.34; return u > 1 ? null : { ...about(h.x, h.y - S / 2 - 620 * t + 925 * t * t, 360 * sm(u), S), sx: lerp(k, 1, sm(u)) }; })) return;
      if (await p.leap({ x: cx(p, h.x + (h.x < W / 2 ? 120 : -120)), y: floor(p) })) await p.play(how === 'freed' ? 'item-hug' : 'adv-squash-stretch');
      return;
    }
    case 'graph-tangled': {
      const wide = S * (p.c === 'kip' ? 0.36 : p.c === 'vex' ? 0.2 : 0.33), marks = p.seen('#v-graph [class*="tags"] b, #v-graph [class*="tags"] svg', 60).map(m => ({ x: m.box.x, y: m.box.y })).filter(m => m.y > 16), c = { x: cx(p, W * (0.32 + p.rnd() * 0.36)), y: Math.max(S * 2, H * 0.46) };
      const ends = [-0.9, -0.35, 0.3, 0.95].map((g, i) => { const w = { x: c.x + Math.sin(g) * 260, y: c.y - Math.cos(g) * 200 }; return marks.sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y)).find(m => Math.hypot(m.x - w.x, m.y - w.y) < 150 && m.y < c.y - 60) ?? { x: w.x, y: Math.max(12, w.y + i) }; });
      if (!await p.take('spool')) return; if (!await p.leap({ x: c.x, y: c.y + S / 2 }, { hang: true })) return; const s = art.sheet('crew-thread'), ls = ends.map(() => art.draw(s, 'path', {})), wrap = art.draw(s, 'path', {}); p.pose('silly-spin-out-of-control'); void p.take(null);
      const pull = (x: number, y: number, k: number, n: number) => { ls.forEach((l, i) => { l.style.opacity = i < n ? '1' : '0'; l.setAttribute('d', `M${x + (i - 1.5) * 9} ${y - S * 0.1} L${lerp(x, ends[i].x, k)} ${lerp(y, ends[i].y, k)}`); }); let q = ''; for (let j = 0; j < 7; j++) q += `M${x - wide} ${y - S * (0.22 - j * 0.075)} Q${x} ${y - S * (0.2 - j * 0.075) + 7} ${x + wide} ${y - S * (0.25 - j * 0.075)} `; wrap.setAttribute('d', q); };
      if (!await p.drive(t => { const k = sm(t / 0.9), y = c.y + Math.sin(t * 5) * 16 * Math.exp(-t * 2); pull(c.x, y, k, 4); wrap.style.opacity = String(k); return t > 1.1 ? null : about(c.x, y, 540 * k, S); })) return; say();
      const how = await stuck(p, 4, 'stuck-legs', (t, tug, left) => { const y = c.y + (4 - left) * 9 + Math.sin(t * 2.2) * 5 + tug * 14, x = c.x + Math.sin(t * 1.4) * 11 * (5 - left) * 0.6; pull(x, y, 1, Math.max(1, left)); return about(x, y, 540 + Math.sin(t * 1.4) * 10 * Math.min(1, t) + tug * 24, S); });
      if (how === 'cut') return; void art.fade(s, 220); const h = p.here(); if (await p.leap({ x: h.x, y: floor(p), rot: 720 }, { clear: 0, splat: true })) { art.quake(4); await p.play(how === 'freed' ? 'cheer-two-arm' : 'silly-dizzy'); }
      return;
    }
    case 'time-fossil': {
      const x = cx(p, W * (0.28 + p.rnd() * 0.44)), y = floor(p); if (!await p.go({ x, y })) return; p.pose('emotion-bored'); const a = p.here();
      // the years go over it
      if (!await p.drive(t => { const k = sm(t / 2.4); p.filter(`sepia(${k.toFixed(2)}) grayscale(${(k * 0.7).toFixed(2)}) contrast(${(1 - 0.25 * k).toFixed(2)})`); return t > 2.5 ? null : { ...a, x: a.x + Math.sin(t * 40) * 0.8 * k }; }, { legs: true })) return;
      const slab = art.div('crew-slab'), put = (tug: number, left: number) => { slab.style.transform = `translate(${(x + Math.sin(tug * 18) * 5 * tug).toFixed(1)}px,${(y + 6).toFixed(1)}px) rotate(${((3 - left) * 3 + Math.sin(tug * 14) * 3 * tug).toFixed(1)}deg)`; slab.style.opacity = '1'; }; slab.style.zIndex = '-1';
      put(0, 3); void art.fly(slab, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 700); p.filter('grayscale(1) brightness(.62) sepia(.45) contrast(.9)'); say();
      const how = await stuck(p, 3, 'idle-blink-slow', (_t, tug, left) => { put(tug, left); return { x: x + Math.sin(tug * 18) * 5 * tug, y: y - 4, rot: (3 - left) * 3, sx: 0.96 }; }, 15); if (how === 'cut') return;
      p.filter(''); art.bits(x, y - S * 0.4, 20); art.ring(x, y, 110); art.drop(slab); art.quake(4); if (await p.leap({ x: cx(p, x + 80), y }, { clear: 90 })) await p.play(how === 'freed' ? 'cheer-spin-burst' : 'adv-elastic-bounce');
      return;
    }
    case 'museum-painting': {
      const w = S * 2.1, h = S * 1.75, x = cx(p, W * (0.26 + p.rnd() * 0.48)), y = Math.max(h + 40, H * 0.6), f = art.div('crew-frame crew-canvas', `left:${x - w / 2}px;top:${y - h}px;width:${w}px;height:${h}px`); f.style.zIndex = '-1';
      const cord = art.sheet('crew-cord'), string = art.draw(cord, 'path', {}); cord.style.zIndex = '-1'; const hang = (dy: number) => string.setAttribute('d', `M${x - w * 0.36} ${y - h + dy} L${x} ${Math.min(0, y - h - 60 + dy)} L${x + w * 0.36} ${y - h + dy}`);
      if (!await p.drive(t => { const k = sm(t / 0.8); hang(-(1 - k) * (y + 30)); f.style.translate = `0 ${(-(1 - k) * (y + 30)).toFixed(1)}px`; f.style.rotate = `${(Math.sin(t * 11) * 4 * Math.exp(-t * 2.2)).toFixed(2)}deg`; return t > 1.3 ? null : p.here(); }, { legs: true })) return;
      if (!await p.leap({ x, y: y - 16 + S * 0.1 }, { hang: true })) return; art.ring(x, y - h / 2, 80, 1); p.filter('saturate(1.6) contrast(1.15) sepia(.28)'); say(); let was = 0;
      const how = await stuck(p, 2, 'walk-follow-leader', (t, tug) => { const q = x + Math.sin(t * 1.1) * (w * 0.5 - S * 0.56), d: 1 | -1 = Math.cos(t * 1.1) > 0 ? 1 : -1; if (d !== was) { was = d; p.face(d); } f.style.rotate = `${(Math.sin(tug * 16) * 5 * tug).toFixed(2)}deg`; return { x: q, y: y - 16 + S * 0.1, sx: 0.78 }; }, 15);
      p.filter(''); if (how === 'cut') return; const e = p.here(); art.bits(e.x, e.y - S * 0.4, 12, 'paper'); p.pose('leap-air'); if (!await p.drive(t => { const u = t / 0.36; return u > 1 ? null : { x: e.x, y: e.y - 560 * t + 925 * t * t, sx: lerp(0.78, 1, sm(u)) }; })) return;
      void art.fly(f, [{ transform: 'none' }, { transform: `translateY(${-y - 80}px)` }], 900, 200, 'ease-in'); void art.fly(cord, [{ transform: 'none' }, { transform: `translateY(${-y - 80}px)` }], 900, 200, 'ease-in'); if (await p.leap({ x: cx(p, x + S), y: floor(p) })) await p.play(how === 'freed' ? 'prank-apology-bow' : 'emotion-proud'); art.drop(f);
      return;
    }
    case 'earth-crater': {
      const e = p.earth(); if (!e || e.scene === 'space') return p.play('jump-spin').then(() => undefined); const a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1, globe = e.scene === 'globe';
      const th = () => { const q = p.earth() ?? e; return d * (headroom(q, S) + 0.2); }, spot = () => { const q = p.earth() ?? e, g = th(); return globe ? { x: q.cx + q.r * Math.sin(g), y: q.cy - q.r * Math.cos(g), rot: g * 57.3 } : { x: W * 0.5, y: H * 0.8, rot: 0 }; };
      if (!await p.play('leap-crouch')) return; p.pose('move-flight-glide'); if (!await p.drive(t => (t > 0.95 ? null : { x: a.x, y: a.y - (a.y + S * 1.2) * (t / 0.95) ** 2.2 }))) return;
      const z = spot(), n = { x: Math.sin((z.rot * Math.PI) / 180), y: -Math.cos((z.rot * Math.PI) / 180) }, from = { x: z.x + n.x * H * 0.7, y: z.y + n.y * H * 0.7 }; p.pose('fall-forward-safe'); let last = 0;
      const deep = S * 0.42;
      // upside down the feet are the top: they are its own height above the hole, less the part that is in it
      const over = (q: { x: number; y: number; rot: number }, out: number) => { const g = (q.rot * Math.PI) / 180; return { x: q.x + Math.sin(g) * (S - deep + out), y: q.y - Math.cos(g) * (S - deep + out) }; };
      if (!await p.drive(t => { const k = t / 0.62; if (k > 1) return null; const u = k * k, x = lerp(from.x, z.x + n.x * (S - deep), u), y = lerp(from.y, z.y + n.y * (S - deep), u); if (t - last > 0.035) { last = t; art.ghost(x, y, z.rot + 180, 360, 0.3); } return { x, y, rot: z.rot + 180 }; })) return;
      const pit = art.div('crew-pit', `left:${z.x - S * 0.5}px;top:${z.y - S * 0.17}px;width:${S}px;height:${S * 0.34}px;transform:rotate(${z.rot}deg)`); art.ring(z.x, z.y, 150, globe ? 0.6 : 0.3); art.bits(z.x, z.y, 16); art.quake(11); say();
      const how = await stuck(p, 3, 'stuck-legs', (t, tug, left) => { const q = spot(); pit.style.left = `${q.x - S * 0.5}px`; pit.style.top = `${q.y - S * 0.17}px`; return { ...over(q, (3 - left) * S * 0.08 + tug * S * 0.14), rot: q.rot + 180 + Math.sin(t * 7) * 5 + Math.sin(tug * 16) * 8 * tug }; });
      if (how === 'cut') return; const h = p.here(), m = { x: h.x - n.x * S / 2, y: h.y - n.y * S / 2 }; void art.fade(pit, 700); art.bits(z.x, z.y, 10); p.pose('leap-air'); if (!await p.drive(t => (t > 0.42 ? null : about(m.x - d * 130 * t, m.y - 560 * t + 925 * t * t, z.rot + 180 + (180 - z.rot) * sm(t / 0.42), S)))) return;
      p.status('dusty', 3200); if (await p.leap({ x: cx(p, h.x - d * 130), y: floor(p) })) await p.play('silly-shake-head');
      return;
    }

    /* ── the inspect panel ── */
    case 'model-logroll': {
      const b = p.seen('#panel.open .exh-art', 1)[0]; if (!b) return p.play('emotion-curious').then(() => undefined);
      const parts = b.el.querySelector('canvas') ? [] : Array.from(b.el.querySelectorAll('svg > *')).slice(0, 40), top = () => { const r = b.el.getBoundingClientRect(), m = Math.min(...parts.map(e => e.getBoundingClientRect()).filter(q => q.height > 6).map(q => q.top)); return { x: r.left + r.width / 2, y: Number.isFinite(m) ? Math.max(r.top + 8, Math.min(r.top + r.height * 0.6, m + 4)) : r.top + r.height * 0.3, w: r.width }; }, a = top(); if (!await p.leap({ x: a.x, y: Math.max(S + 6, a.y) })) return; say();
      // it has to keep walking to stay on top, and sooner or later it is a step behind
      let off = 0, v = 0, d: 1 | -1 = p.rnd() < 0.5 ? 1 : -1, next = 0, fell: 1 | -1 | 0 = 0;
      if (!await p.drive((t, dt) => { const q = top(); if (t > next) { next = t + 0.62; p.pose(Math.abs(off) > q.w * 0.12 ? 'globe-scramble' : 'walk-hurry'); } if (Math.floor(t / 2.6) % 2 === (d > 0 ? 1 : 0)) d = -d as 1 | -1; v += (d * 60 - off * 3.2 * (t < 6 ? 1 : -0.4) - v) * dt * 3; off += v * dt; p.face(v > 0 ? -1 : 1); p.spin(150 + Math.abs(v)); if (Math.abs(off) > q.w * 0.3 || t > 11) { fell = off > 0 ? 1 : -1; return null; } return { x: q.x + off, y: Math.max(S + 6, q.y + (off / q.w) ** 2 * 90), rot: (off / q.w) * 70 }; }, { legs: true })) return;
      p.spin(0); p.pose('globe-scramble'); const h = p.here(); if (await p.leap({ x: cx(p, h.x + fell * 90), y: floor(p) }, { clear: 24, splat: true })) await p.play('silly-dizzy');
      return;
    }
    case 'panel-push': {
      const b = p.seen('#panel.open', 1, true)[0] ?? p.seen('#panel.open .exh-art', 1)[0]; if (!b) return p.play('emotion-curious').then(() => undefined); const r = b.el.getBoundingClientRect(), d: 1 | -1 = r.left > W / 2 ? 1 : -1, wall = d > 0 ? r.left : r.right, y = floor(p);
      if (!await p.go({ x: cx(p, wall - d * S * 2.3), y })) return; p.face(d);
      const away = async () => { p.pose('leap-air'); const h = p.here(); if (!await p.drive(t => (t > 0.38 ? null : about(h.x - d * 460 * t, h.y - S / 2 - 380 * t + 925 * t * t, -d * 360 * sm(t / 0.38), S)))) return false; return p.leap({ x: cx(p, p.here().x - d * 90), y }, { splat: true }); };
      if (r.bottom < H - S * 0.7) {
        // it hangs too high to lean on: it takes a run and throws itself at it
        for (let n = 0; n < 2; n++) {
          p.pose('emotion-scheming'); if (!await p.wait(450)) return; if (!await p.play('leap-crouch')) return; p.pose('leap-air'); const a = p.here(), hit = { x: wall - d * S * 0.4, y: Math.min(y, r.bottom - S * 0.15) }, T = 0.42 + Math.hypot(hit.x - a.x, hit.y - a.y) / 1500;
          if (!await p.drive(t => { const k = t / T; return k > 1 ? null : { ...hop(a, hit, 60, k), rot: d * 24 * sm(k) }; })) return; art.wobble(b.el, 'side', d); art.ring(wall, hit.y - S * 0.4, 70, 1); art.bits(wall, hit.y - S * 0.4, 6, 'star'); if (n === 0) say(); if (!await away()) return; if (n === 0 && !await p.go({ x: cx(p, wall - d * S * 2.3), y })) return; p.face(d);
        }
        await p.play('emote-angry'); return;
      }
      if (!await p.walk({ x: wall - d * S * 0.42, y }, 330)) return; say(); p.pose('push-heave'); const a = p.here(); let next = 0.9;
      // the panel gives a little, and pushes back
      const give = (t: number) => 15 * sm(t / 1.6) * (1 + 0.12 * Math.sin(t * 9)); void art.fly(b.el, Array.from({ length: 41 }, (_, i) => ({ translate: `${(d * (i < 36 ? give((i / 40) * 3) : 0)).toFixed(1)}px 0` })), 3000, 0, 'linear').then(() => art.settle(b.el));
      if (!await p.drive(t => { if (t > next) { next += 0.9; p.pose('push-heave'); } return t > 2.62 ? null : { x: a.x + d * give(t), y, rot: d * 5 }; }, { legs: true })) return;
      if (await away()) await p.play('emote-angry');
      return;
    }

    /* ── ropes, balls and backstage ── */
    case 'zip-line': {
      const y = floor(p), d: 1 | -1 = p.here().x < W / 2 ? 1 : -1, A = { x: d > 0 ? 34 : W - 34, y: 74 }, B = { x: d > 0 ? W - 20 : 20, y: H - 46 }; if (!await p.go({ x: cx(p, A.x + d * 50), y })) return; p.face(-d as 1 | -1);
      if (!await p.take('rope')) return; p.pose('throw-over'); if (!await p.wait(300)) return;
      const s = art.sheet('crew-rope'), line = art.draw(s, 'path', {}), knot = art.draw(s, 'circle', { r: 0 }); let end = p.claw(); const h0 = p.here(), c0 = p.claw(), draw = (a: { x: number; y: number }, b: { x: number; y: number }, sag = 0) => line.setAttribute('d', `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2 + sag).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`);
      if (!await p.drive(t => { const k = Math.min(1, t / 0.45), u = 1 - (1 - k) ** 2; end = { x: lerp(c0.x, A.x, u), y: lerp(c0.y, A.y, u) }; draw(p.claw(), end, 20 * (1 - k)); return t > 0.5 ? null : h0; }, { legs: true })) return; art.ring(A.x, A.y, 26, 1); knot.setAttribute('cx', String(A.x)); knot.setAttribute('cy', String(A.y)); knot.setAttribute('r', '4');
      // up the rope, pull by pull
      p.pose('hang-one'); const rise = h0.y - A.y - S * 0.95; let up = 0, v = 0; const xx = A.x + d * 14;
      if (!await p.drive((t, dt) => { const beat = (t % 0.42) / 0.42; v += ((beat < 0.5 ? 560 : 60) - v) * Math.min(1, dt * 12); up = Math.min(rise, up + v * dt); draw(p.claw(), A); return up >= rise || t > 6 ? null : { x: lerp(h0.x, xx, sm(t / 0.8)), y: h0.y - up, rot: Math.sin(t * 7) * 5 }; })) return;
      // the other end goes across, and off it goes
      const h1 = p.here(), c1 = p.claw(); p.face(d); if (!await p.drive(t => { const k = Math.min(1, t / 0.55), c = { x: lerp(c1.x, B.x, k), y: lerp(c1.y, B.y, k * k) }; draw(A, c, 60 * (1 - k)); return t > 0.6 ? null : { ...h1, y: h1.y + Math.sin(t * 9) * 2 }; })) return; art.ring(B.x, B.y, 26, 1); say();
      const run = Math.abs(B.x - A.x), hang = tall(p.c, S) + 18, start = Math.abs(h1.x - A.x), off = h1.y - lerp(A.y, B.y, start / run) - 26 * Math.sin((start / run) * Math.PI), stop = run - 90, sling = art.draw(s, 'path', {}); let gone = start, w = 0, lean = 0, last = 0;
      const ok = await p.drive((t, dt) => {
        w += (520 - w * 0.35) * dt; gone += w * dt; const k = gone / run, dip = 26 * Math.sin(Math.min(1, k) * Math.PI), px = A.x + d * gone, py = lerp(A.y, B.y, k) + dip; line.setAttribute('d', `M${A.x} ${A.y} L${px.toFixed(1)} ${py.toFixed(1)} L${B.x} ${B.y}`); const c1 = p.claw('L'), c2 = p.claw('R'), low = lerp(off, hang, sm(t / 0.45)); sling.setAttribute('d', `M${c1.x.toFixed(1)} ${c1.y.toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)} L${c2.x.toFixed(1)} ${c2.y.toFixed(1)}`);
        lean += (-d * Math.min(26, w * 0.04) - lean) * Math.min(1, dt * 7); if (t - last > 0.07) { last = t; art.bits(px, py, 1, 'star'); } return gone >= stop || py + low > y || t > 8 ? null : { x: px, y: py + low, rot: lean };
      });
      void art.fade(s, 500); if (!ok) return; void p.take(null); if (await p.leap({ x: cx(p, p.here().x + d * 60), y }, { clear: 0 })) { await p.play('walk-stop-skid'); await p.play('cheer-two-arm'); }
      return;
    }
    case 'skip-rope': {
      const y = floor(p), x = cx(p, p.here().x); if (!await p.go({ x, y })) return; if (!await p.take('rope')) return; await p.wait(250); p.letGo(); p.pose('rope-skip'); say();
      const s = art.sheet('crew-rope'), rope = art.draw(s, 'path', {}), reach = S * 0.6; let ph = 0, n = 0, next = 0.9; const trip = 11 + Math.floor(p.rnd() * 4);
      if (!await p.drive((t, dt) => {
        ph += dt * (0.9 + Math.min(1.3, t * 0.17)) * Math.min(1, t * 2) * Math.PI * 2; if (t > next) { next = t + 0.9; p.pose('rope-skip'); }
        const c = Math.cos(ph), a = p.claw('L'), b = p.claw('R'), l = a.x < b.x ? a : b, r = a.x < b.x ? b : a, m = (l.y + r.y) / 2, to = c > 0 ? m - c * S * 0.95 : lerp(m, y - 1, -c), q = 2 * to - m;
        // round behind it, over its head, down in front and under its feet
        s.style.zIndex = Math.sin(ph) > 0 ? '3' : '-1'; rope.setAttribute('d', `M${l.x.toFixed(1)} ${l.y.toFixed(1)} C${(l.x - reach * 0.7).toFixed(1)} ${lerp(m, q, 0.75).toFixed(1)} ${(r.x + reach * 0.7).toFixed(1)} ${lerp(m, q, 0.75).toFixed(1)} ${r.x.toFixed(1)} ${r.y.toFixed(1)}`);
        const k = Math.floor((ph - Math.PI) / (Math.PI * 2)); if (k >= n) { n = k + 1; art.bits(x, y, 1); } if (n > trip && c < -0.9) return null;
        return { x, y, lift: 30 * Math.max(0, -c) ** 0.8, sy: 1 - 0.07 * Math.max(0, c), sx: 1 + 0.05 * Math.max(0, c) };
      }, { legs: true })) return;
      // caught in it
      void art.fade(s, 350); if (await p.leap({ x: cx(p, x + 50), y }, { clear: 26, quick: true, splat: true })) await p.play('emotion-embarrassed');
      return;
    }
    case 'bowling': {
      const y = floor(p), m = p.mates(), a0 = p.here(), mean = m.length ? m.reduce((q, z) => q + z.x(), 0) / m.length : W / 2, d: 1 | -1 = a0.x < mean ? 1 : -1; if (!await p.go({ x: cx(p, m.length ? Math.max(0, Math.min(W, (d > 0 ? Math.min(...m.map(q => q.x())) : Math.max(...m.map(q => q.x()))) - d * W * 0.26)) : a0.x), y })) return;
      p.face(d); p.pose('emotion-scheming'); if (!await p.wait(550)) return; if (!await p.play('leap-crouch')) return; p.pose('shell-tuck'); if (!await p.wait(380)) return;
      const r = S * 0.36, a = p.here(), hit = new Set<CharacterId>(); let x = a.x, v = 0, rot = 0, lift = 0, lv = 0, dir: number = d, last = 0;
      const ok = await p.drive((t, dt) => {
        v = t < 0.7 ? v + 1050 * dt : v * Math.exp(-dt * 0.42); x += dir * v * dt; rot += ((dir * v) / r) * dt * 57; if (x > W - r) { x = W - r; dir = -1; v *= 0.45; art.quake(4); art.bits(x, y - r, 4); } if (x < r) { x = r; dir = 1; v *= 0.45; art.quake(4); art.bits(x, y - r, 4); }
        lv -= 1850 * dt; lift = Math.max(0, lift + lv * dt); if (!lift) lv = 0;
        for (const q of m) if (!hit.has(q.c) && Math.abs(q.x() - x) < S * 0.55) { hit.add(q.c); q.act('leap-splat'); art.bits(q.x(), y - S * 0.5, 7, 'star'); art.ring(q.x(), y - S * 0.4, 60, 1); lv = 260; v *= 0.86; if (hit.size === m.length) say(); }
        if (t - last > 0.05 && v > 260) { last = t; art.ghost(x, y - r + S * 0.33 - lift + r * 0.36, rot, 240, 0.22); }
        return (t > 1 && v < 130) || t > 5 ? null : { ...about(x, y - r - lift, rot, S), lift: 0 };
      });
      if (!ok) return; const r0 = ((rot % 360) + 540) % 360 - 180; if (!await p.drive(t => { const k = sm(t / 0.4); return t > 0.42 ? null : about(x + dir * 30 * k, lerp(y - r, y - S / 2, k), r0 * (1 - k), S); })) return;
      if (await p.play('shell-peek')) await p.play(m.length ? 'cheer-victory-pose' : 'emotion-embarrassed');
      return;
    }
    case 'leapfrog': {
      const y = floor(p), m = p.mates().sort((a, b) => a.x() - b.x()); if (!m.length) return p.play('jump-spin').then(() => undefined); if (Math.abs(p.here().x - m[0].x()) > Math.abs(p.here().x - m[m.length - 1].x())) m.reverse();
      const d: 1 | -1 = p.here().x < m[0].x() ? 1 : -1; if (!await p.go({ x: cx(p, m[0].x() - d * S * 1.5), y })) return; say();
      for (const [i, q] of m.entries()) { const x = cx(p, q.x()); if (!await p.leap({ x, y: y - tall(q.c, S) + 4 }, { clear: 70, quick: i > 0 })) return; q.act('leap-land'); art.bits(x, y - tall(q.c, S), 4, 'star'); }
      const h = p.here(); if (await p.leap({ x: cx(p, h.x + (h.x + d * S * 1.6 > W - S / 2 || h.x + d * S * 1.6 < S / 2 ? -d : d) * S * 1.6), y }, { clear: 130, quick: true })) { m.forEach(q => q.act('emote-angry')); await p.play('emote-laugh'); }
      return;
    }
    case 'grow-shrink': {
      const y = floor(p), a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1; if (a.y < y - 20 && !await p.leap({ x: a.x, y })) return; const big = Math.min(2.5, (H * 0.55) / S), boing = (t: number, from: number, to: number) => { const k = 1 - Math.exp(-t * 5) * Math.cos(t * 14); return from + (to - from) * k; }; let x = cx(p, a.x), foot = 0;
      p.pose('idle-startle-ready'); if (!await p.drive(t => (t > 1.3 ? null : { x: x + Math.sin(t * 40) * 1.5 * Math.max(0, 0.4 - t), y, sx: boing(Math.max(0, t - 0.35), 1, big) }), { legs: true })) return; say(); p.face(d);
      // every step is felt
      p.pose('walk-march'); if (!await p.drive((t, dt) => { x = Math.max(S * big * 0.5, Math.min(W - S * big * 0.5, x + d * 85 * dt)); const step = Math.floor(t / 0.62); if (step > foot) { foot = step; art.quake(6); art.bits(x, y, 6); if (step === 2) p.pose('walk-march'); if (step === 3) p.mates().forEach(q => q.act('emotion-worried')); } return t > 2.9 ? null : { x, y, sx: big, lift: Math.abs(Math.sin((t / 0.62) * Math.PI)) * 9, rot: Math.sin((t / 0.62) * Math.PI) * 3 }; }, { legs: true })) return;
      // hic
      p.pose('emotion-worried'); if (!await p.drive(t => (t > 1.2 ? null : { x, y, sx: t < 0.35 ? big * (1 + 0.06 * Math.sin(t * 18)) : boing(t - 0.35, big, 0.32) }), { legs: true })) return; art.bits(x, y - 20, 8); p.pose('walk-hurry'); let last = 0; const x1 = x;
      if (!await p.drive(t => { if (t - last > 0.6) { last = t; p.pose('walk-hurry'); } const q = x1 + Math.sin(t * 2.6) * 130; p.face(Math.cos(t * 2.6) > 0 ? 1 : -1); x = Math.max(30, Math.min(W - 30, q)); return t > 2.4 ? null : { x, y, sx: 0.32 }; }, { legs: true })) return;
      p.pose('idle-startle-ready'); const e = cx(p, x); if (!await p.drive(t => (t > 1.1 ? null : { x: lerp(x, e, sm(t / 0.3)), y, sx: boing(Math.max(0, t - 0.2), 0.32, 1) }), { legs: true })) return; await p.play('emotion-relieved');
      return;
    }
    case 'page-peel': {
      const y = floor(p), d: 1 | -1 = p.here().x > W / 2 ? 1 : -1, C = (s: number) => ({ x: s > 0 ? W : 0, y: H }), under = art.sheet('crew-page'), dark = art.draw(under, 'path', { class: 'under' }), over = art.sheet('crew-page'), flap = art.draw(over, 'path', { class: 'flap' }), curl = curlPaint(over); under.style.zIndex = '-1'; over.style.zIndex = '3';
      // a folded corner is a mirror: the crease is half way between where the corner was and where it is now
      const fold = (s: number, T: { x: number; y: number }) => { const c = C(s), dx = Math.max(1, Math.abs(c.x - T.x)), dy = Math.max(1, c.y - T.y), q = dx * dx + dy * dy, P = `${(c.x - s * Math.min(W, q / (2 * dx))).toFixed(1)} ${H}`, Q = `${c.x} ${(H - q / (2 * dy)).toFixed(1)}`; dark.setAttribute('d', `M${P} L${Q} L${c.x} ${H} Z`); flap.setAttribute('d', `M${P} L${Q} L${T.x.toFixed(1)} ${T.y.toFixed(1)} Z`); curl((c.x + T.x) / 2, (c.y + T.y) / 2, T.x, T.y); };
      const c = C(d); fold(d, { x: c.x - d, y: H - 1 }); if (!await p.go({ x: cx(p, c.x), y })) return; p.face(d); p.pose('push-heave'); const a = p.here(); let T = { x: c.x - d, y: H - 1 };
      if (!await p.drive(t => { const k = sm(t / 1.5), q = p.claw(); T = { x: lerp(c.x - d, q.x, Math.min(1, k * 1.6)), y: lerp(H - 1, q.y - 26 * k, k) }; fold(d, T); return t > 1.6 ? null : { x: a.x - d * 105 * k, y, rot: -d * 6 * k }; }, { legs: true })) return; say(); if (!await p.wait(350)) return;
      const b = p.here(), T0 = T; p.pose('walk-sneak'); if (!await p.drive(t => { const k = sm(t / 1.1), z = sm((t - 0.75) / 0.6); fold(d, { x: lerp(T0.x, c.x - d, z), y: lerp(T0.y, H - 1, z) }); return t > 1.4 ? null : { x: lerp(b.x, c.x - d * 12, k), y, sx: 1 - 0.5 * k, o: 1 - sm((k - 0.55) / 0.4) }; }, { legs: true })) return;
      // behind the page it is a long way across
      if (!await p.drive(t => (t > 0.9 ? null : { x: c.x, y, o: 0 }))) return; const e = C(-d), open = { x: e.x + d * 150, y: H - 88 }; fold(-d, { x: e.x + d, y: H - 1 }); p.face(d); p.pose('walk-sneak');
      if (!await p.drive(t => { const z = sm(t / 0.6), k = sm((t - 0.35) / 1); fold(-d, { x: lerp(e.x + d, open.x, z), y: lerp(H - 1, open.y, z) }); return t > 1.4 ? null : { x: lerp(e.x + d * 12, e.x + d * 190, k), y, sx: 0.5 + 0.5 * k, o: sm(k / 0.35) }; }, { legs: true })) return;
      p.face(-d as 1 | -1); p.pose('object-polish'); const h = p.here(); if (!await p.drive(t => { const z = sm(t / 0.7); fold(-d, { x: lerp(open.x, e.x + d, z), y: lerp(open.y, H - 1, z) }); return t > 0.75 ? null : h; }, { legs: true })) return; under.remove(); over.remove(); await p.play('emotion-proud');
      return;
    }
    case 'card-surf': {
      const cards = p.seen('.arch-grid .card', 60, true).filter(q => q.box.y - q.box.h / 2 > S * 0.7 && q.box.y - q.box.h / 2 < H * 0.92), q = cards[Math.floor(p.rnd() * cards.length)]; if (!q) return p.play('emotion-curious').then(() => undefined);
      const b = q.box, top = b.y - b.h / 2; if (!await p.leap({ x: b.x, y: top + 3 })) return; p.pose('emotion-scheming'); if (!await p.wait(450)) return;
      // the card comes loose, lies down under its feet, and away
      const t0 = art.twin(q.el); art.hide(q.el, 30_000); const put = (x: number, y: number, rot: number, flat: number) => { t0.style.transform = `translate(${(x - b.x).toFixed(1)}px,${(y - b.y + (b.h / 2) * flat).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scaleY(${flat.toFixed(3)})`; }; const flat = Math.min(0.3, 26 / b.h), d: 1 | -1 = b.x < W / 2 ? 1 : -1;
      p.pose('rope-skip'); say(); p.face(d); let x = b.x, y = top + 3, last = 0, next = 1; const y1 = Math.min(H - 60, H * 0.8);
      if (!await p.drive((t, dt) => {
        const k = sm(t / 0.5), v = 330 * sm(t / 0.9); x += d * v * dt; const wave = Math.sin(t * 3.1) * 34 * sm(t / 1.2); y = lerp(top + 3, y1 - 60, sm(t / 3)) + wave; const slope = d * Math.atan2(Math.cos(t * 3.1) * 105, 330) * 57 * sm(t / 1.2); put(x, y, slope, lerp(1, flat, k)); if (t > next) { next = t + 0.9; p.pose('rope-skip'); } if (t - last > 0.06) { last = t; art.bits(x - d * b.w * 0.45, y + 8, 1); }
        return x > W + S || x < -S ? null : { x, y: y + 2 + 8 * k, rot: slope };
      })) return;
      // out at one side, in at the other, and it puts the card back
      const x2 = d > 0 ? -S : W + S; x = x2; if (!await p.drive(t => { const k = t / 1.5, u = sm(k), px = lerp(x2, b.x, u), py = lerp(y, top + 3, u) - 40 * Math.sin(u * Math.PI), f = lerp(flat, 1, sm((k - 0.7) / 0.3)); put(px, py, -d * 10 * Math.sin(u * Math.PI), f); return k > 1 ? null : { x: px, y: py + 2 + 8 * (1 - sm((k - 0.7) / 0.3)), rot: -d * 10 * Math.sin(u * Math.PI) }; })) return;
      art.drop(t0); art.show(q.el); art.wobble(q.el, 'bump'); if (await p.leap({ x: cx(p, b.x + d * 60), y: floor(p) })) await p.play('cheer-two-arm');
      return;
    }
    case 'graph-pluck': {
      const tags = p.seen('#v-graph [class*="tags"] b, #v-graph [class*="tags"] svg', 60); if (!tags.length) return p.play('emotion-curious').then(() => undefined); const near = tags.filter(q => q.box.y > S && q.box.y < H * 0.66), m = near[Math.floor(p.rnd() * near.length)] ?? tags[0];
      const y = floor(p); if (!await p.go({ x: cx(p, m.box.x), y })) return; if (!await p.take('spool')) return; p.pose('throw-over'); if (!await p.wait(300)) return; const s = art.sheet('crew-thread'), line = art.draw(s, 'path', {}), a = p.here(), hook = { x: m.box.x, y: m.box.y + m.box.h / 2 }, c0 = p.claw(); let tug = 0;
      if (!await p.drive(t => { const k = Math.min(1, t / 0.36), c = p.claw(); line.setAttribute('d', `M${c.x} ${c.y} L${lerp(c0.x, hook.x, k)} ${lerp(c0.y, hook.y, k)}`); return t > 0.4 ? null : a; }, { legs: true })) return;
      for (let n = 0; n < 3; n++) {
        p.pose('rope-haul'); if (!await p.drive(t => { tug = 16 * sm(t / 0.5); const c = p.claw(); line.setAttribute('d', `M${c.x} ${c.y} L${hook.x} ${hook.y}`); return t > 0.55 ? null : { x: a.x, y, sy: 1 - tug / 90 }; }, { legs: true })) return; if (n === 0) say();
        // the note runs out through the whole graph
        for (const q of tags) { const far = Math.hypot(q.box.x - hook.x, q.box.y - hook.y); art.wobble(q.el, n % 2 ? 'side' : 'press', 1, far * 0.9); } art.ring(hook.x, hook.y, 200 + n * 70, 1);
        if (!await p.drive(t => { const c = p.claw(), w = Math.sin(t * 60) * 13 * Math.exp(-t * 4.5); line.setAttribute('d', `M${c.x} ${c.y} Q${(c.x + hook.x) / 2 + w} ${(c.y + hook.y) / 2} ${hook.x} ${hook.y}`); return t > 0.75 ? null : a; }, { legs: true })) return;
      }
      void art.fade(s, 300); await p.take(null); await p.play('prank-apology-bow');
      return;
    }
    case 'time-age': {
      const y = floor(p), d: 1 | -1 = p.here().x < W / 2 ? 1 : -1, far = Math.min(W * 0.6, 640); if (!await p.go({ x: cx(p, d > 0 ? W * 0.16 : W * 0.84), y })) return; const a = p.here(); p.face(d);
      p.pose('shell-tuck'); if (!await p.drive(t => (t > 0.9 ? null : { x: a.x, y, sx: 1 - 0.68 * sm(t / 0.8) }), { legs: true })) return; await p.wait(300); art.bits(a.x, y - 14, 6); let x = a.x, age = 0, look = '', last = 0;
      // hatched, grown, slower, grey
      if (!await p.drive((t, dt) => {
        age = Math.min(1, t / 7.4); const size = age < 0.4 ? 0.32 + 0.68 * sm(age / 0.4) : 1 - 0.1 * sm((age - 0.6) / 0.4), v = (age < 0.4 ? 150 : age < 0.7 ? 105 : 42) * (far / 640); x += d * v * dt; const pose = age < 0.35 ? 'walk-hurry' : age < 0.68 ? 'walk-march' : 'walk-sneak'; if (pose !== look || t - last > 0.9) { look = pose; last = t; p.pose(pose); }
        const old = sm((age - 0.55) / 0.4); p.filter(old > 0 ? `grayscale(${(old * 0.9).toFixed(2)}) brightness(${(1 + old * 0.18).toFixed(2)})` : ''); return age >= 1 ? null : { x: cx(p, x), y, sx: size, rot: d * (age > 0.6 ? 9 * old : 0), lift: age < 0.35 ? Math.abs(Math.sin(t * 9)) * 9 : 0 };
      }, { legs: true })) return;
      say(); p.pose('emotion-bored'); const e = p.here(); if (!await p.wait(700)) return; art.ring(e.x, e.y - S * 0.4, 100, 1); art.bits(e.x, e.y - S * 0.4, 20, 'star'); p.filter(''); if (await p.leap({ x: e.x, y }, { clear: 110 })) await p.play('cheer-spin-burst');
      return;
    }
    case 'museum-heist': {
      const y = floor(p), x = cx(p, W * (0.3 + p.rnd() * 0.4)); if (!await p.go({ x, y })) return; if (!await p.take('rope')) return; p.pose('throw-over'); if (!await p.wait(300)) return; const s = art.sheet('crew-rope'), line = art.draw(s, 'path', {}), a = p.here(), c0 = p.claw(); s.style.zIndex = '-1';
      if (!await p.drive(t => { const k = Math.min(1, t / 0.4), c = p.claw(); line.setAttribute('d', `M${c.x} ${c.y} L${lerp(c0.x, x, k)} ${lerp(c0.y, 0, k)}`); return t > 0.45 ? null : a; }, { legs: true })) return;
      // straight up and out of sight
      p.pose('hang-one'); let up = 0, v = 0; if (!await p.drive((_t, dt) => { v = Math.min(900, v + 1500 * dt); up += v * dt; const c = p.claw(); line.setAttribute('d', `M${c.x} ${c.y} L${x} 0`); return a.y - up < -10 ? null : { x, y: a.y - up }; })) return; line.setAttribute('d', ''); void p.take(null);
      if (!await p.drive(t => (t > 0.8 ? null : { x, y: -S * 1.2, rot: 180, o: 0 }))) return; p.pose('idle-look-down'); let next = 1.6; const low = y - S * 1.25;
      // and down again, feet up, without a sound, stopping just short of the floor
      const h = (t: number) => (t < 2.6 ? lerp(-S, low, sm(t / 2.6)) : low + Math.sin((t - 2.6) * 3) * 4); if (!await p.drive(t => { const yy = h(t), sw = Math.sin(t * 1.7) * 4 * sm(t); line.setAttribute('d', `M${x + sw} ${yy + 6} L${x} 0`); if (t > next) { next = t + 1.5; p.pose(t < 3 ? 'idle-look-left' : 'idle-look-right'); if (t > 3) say(); } return t > 6 ? null : { x: x + sw, y: yy, rot: 180 + sw }; })) return;
      // the knot was not very good
      p.pose('idle-startle-ready'); art.bits(x, low, 4); void art.fly(s, [{ transform: 'none' }, { transform: `translateY(${-H}px)` }], 420, 0, 'ease-in'); if (await p.leap({ x, y, rot: 360 }, { clear: 0, splat: true })) { art.quake(6); p.mates().forEach(q => q.act('idle-startle-ready')); await p.play('emotion-guilty'); }
      return;
    }
    case 'earth-comet': {
      const e = p.earth(), a = p.here(), d: 1 | -1 = a.x < W / 2 ? 1 : -1; if (!e) return p.play('jump-spin').then(() => undefined); if (!await p.play('leap-crouch')) return; p.pose('move-flight-glide'); if (!await p.drive(t => (t > 0.95 ? null : { x: a.x, y: a.y - (a.y + S * 1.2) * (t / 0.95) ** 2.2 }))) return;
      const s = art.sheet('crew-comet'), tail = [16, 9, 4].map((w, i) => art.draw(s, 'path', { 'stroke-width': w, opacity: 0.16 + i * 0.2 })), rock = art.draw(s, 'circle', { r: 0 }); s.style.zIndex = '-1'; p.pose('rope-skip'); let last = 0;
      for (const n of [0, 1]) {
        // near and low the first time, far off and small the second
        const dir = n ? -d : d, k0 = n ? 0.5 : 1, A = { x: dir > 0 ? -160 : W + 160, y: H * (n ? 0.42 : 0.2) }, B = { x: dir > 0 ? W + 160 : -160, y: H * (n ? 0.2 : 0.5) }, bow = H * (n ? -0.12 : 0.3), T = n ? 2.6 : 2.1, trail: string[] = []; p.face(dir as 1 | -1); if (!n) say();
        if (!await p.drive(t => { const k = t / T; if (k > 1.25) return null; const u = Math.min(1, k), x = lerp(A.x, B.x, u), y = lerp(A.y, B.y, u) + Math.sin(u * Math.PI) * bow, g = Math.atan2(B.y - A.y + Math.cos(u * Math.PI) * Math.PI * bow, B.x - A.x) * 57.3, r = 25 * k0; trail.push(`${x.toFixed(1)} ${y.toFixed(1)}`); if (trail.length > 34) trail.shift(); if (k > 1) trail.splice(0, 2); tail.forEach((q, i) => q.setAttribute('d', trail.length > 2 ? `M${trail.slice(i * 8 < trail.length - 2 ? i * 8 : 0).join(' L')}` : '')); rock.setAttribute('cx', String(x)); rock.setAttribute('cy', String(y)); rock.setAttribute('r', String(r)); if (t - last > 0.05) { last = t; art.bits(x, y, 1, 'star'); } const lean = dir > 0 ? g : g - 180; return { x, y: y - r + 9 + (S / 2) * (1 - k0), rot: Math.max(-40, Math.min(40, ((lean + 540) % 360) - 180)), sx: k0 }; })) return; tail.forEach(q => q.setAttribute('d', '')); last = 0;
      }
      s.remove(); const x = cx(p, W * (0.3 + p.rnd() * 0.4)); if (!await p.drive(t => (t > 0.05 ? null : { x, y: -S * 0.2 }))) return; if (await p.leap({ x, y: floor(p) }, { clear: 0, splat: true })) { p.quake(8); await p.play('silly-shake-head'); }
      return;
    }
  }
}
