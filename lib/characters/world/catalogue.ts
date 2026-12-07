import { CLIP_IDS } from '../clips';
import type { CharacterId } from '../types';
import type { RClass } from '../../processing/reactions';

/* ============================================================================
   THE CREW'S PHYSICAL WORLD — what a creature can do to what it finds on screen.

   An interaction is a pure record: (target kind) × (verb) × (character) × (clip sequence). Nothing here touches the
   DOM, the engine or a result; the stage reads it, walks the creature to the target, plays the clips and calls the
   effect. Interactions are GENERATED from small tables (traits → verbs → clip pools → voices) so the catalogue is
   large without being copy-pasted; `tools/crew/measure-crew-world.ts` counts what actually came out.

   The crew exists to sometimes help, sometimes annoy: entertainment first. A verb has a `mood`; an annoying one
   may be followed by an apology line (never always).
   ========================================================================== */

export type Trait = 'soft' | 'hard' | 'light' | 'heavy' | 'wet' | 'hot' | 'sharp' | 'fragile' | 'alive' | 'shiny' | 'abstract';
export type Hazard = 'fire' | 'water' | 'ice' | 'electric' | 'spikes' | 'mud' | 'wind' | 'smoke';
export type TargetKind = `item:${RClass}` | 'button:answer' | 'button:ui' | `hazard:${Hazard}`;
export type Mood = 'help' | 'annoy' | 'neutral';
export type Effect =
  | 'none' | 'nudge' | 'knock' | 'toss' | 'roll' | 'pull' | 'spin' | 'nuzzle'
  | 'press' | 'ignite' | 'soak' | 'freeze' | 'shock' | 'prick' | 'mire' | 'gust' | 'singe';
export type Status = 'burning' | 'wet' | 'cold' | 'shocked' | 'stuck' | 'dizzy' | 'dusty' | 'sooty';

export interface Verb {
  id: string; effect: Effect; mood: Mood;
  /** clip sequences; the first clip walks up to / reacts to the target, the last is the payoff */
  clips: readonly (readonly string[])[];
  /** ≤ 6 words, one per character voice (kip eager, vex smug, orra precise) */
  say?: Partial<Record<CharacterId, string>>;
  sorry?: Partial<Record<CharacterId, string>>;
}

export interface Interaction {
  id: string; target: TargetKind; verb: string; who: CharacterId; effect: Effect; mood: Mood;
  clips: readonly string[]; say?: string; sorry?: string; weight: number;
}

/** which traits an item class has */
export const TRAITS_OF: Record<RClass, readonly Trait[]> = {
  mineral: ['hard', 'heavy'], wood: ['hard', 'light'], bone: ['hard', 'light'], fibre: ['soft', 'light'],
  earth: ['soft', 'heavy'], liquid: ['wet', 'soft'], flame: ['hot'], living: ['alive', 'soft'],
  tool: ['hard', 'sharp'], edge: ['sharp', 'hard'], place: ['heavy', 'abstract'], idea: ['abstract', 'light'],
  metal: ['hard', 'shiny', 'heavy'], glass: ['fragile', 'shiny', 'hard'], machine: ['heavy', 'shiny'],
  energy: ['hot', 'abstract'], signal: ['abstract', 'light'],
};

const V = (id: string, effect: Effect, mood: Mood, clips: string[][], say?: Verb['say'], sorry?: Verb['sorry']): Verb => ({ id, effect, mood, clips, say, sorry });

/** the verb bank per trait */
export const VERBS: Record<Trait, readonly Verb[]> = {
  soft: [
    V('swat', 'knock', 'annoy', [['walk-short', 'item-hit'], ['jump-small', 'fight-pillow-swat'], ['idle-startle-ready', 'item-kick']], { kip: 'Bonk! Fluffy!', vex: 'Out of my way.', orra: 'Displaced, softly.' }, { kip: 'Oops! Sorry!', vex: 'Wasn’t me.', orra: 'Apologies. Miscalculated.' }),
    V('toss', 'toss', 'neutral', [['object-squat-pickup', 'item-toss-up'], ['object-one-hand-lift', 'object-throw-arc'], ['object-two-hand-lift', 'object-overhead-lift', 'item-toss-up']], { kip: 'Wheee!', vex: 'Catch!', orra: 'Testing trajectory.' }),
    V('hug', 'nuzzle', 'help', [['walk-bouncy', 'item-hug'], ['object-approach', 'item-hug', 'emotion-delighted'], ['idle-look-at-user', 'item-sleep-on']], { kip: 'So squishy!', vex: 'Fine. Cozy.', orra: 'Texture: pleasant.' }),
    V('roll', 'roll', 'neutral', [['object-spot', 'object-roll-to-peer'], ['walk-sneak', 'item-push'], ['jump-small', 'silly-roll-across']], { kip: 'Roll, roll!', vex: 'Off you go.' }),
    V('pull', 'pull', 'help', [['object-approach', 'item-pull'], ['walk-heavy', 'item-drag'], ['object-spot', 'object-carry-walk']], { kip: 'Come here!', orra: 'Closer, please.' }),
    V('taste', 'none', 'neutral', [['object-sniff-test', 'item-taste', 'emotion-confused'], ['object-approach', 'item-taste']], { kip: 'Hm. Not food.', vex: 'Chewy. Disgusting.' }),
    V('stuff', 'nudge', 'neutral', [['item-hide-behind-back', 'prank-fake-out'], ['object-squat-pickup', 'prank-pocket-item']], { vex: 'Mine now. Maybe.' }),
  ],
  hard: [
    V('pat', 'none', 'neutral', [['object-approach', 'object-tap-test'], ['walk-short', 'object-inspect-close', 'emotion-curious'], ['idle-look-down', 'object-polish']], { kip: 'Good rock.', vex: 'Solid. Respect.', orra: 'Sturdy. Reliable.' }),
    V('knock', 'nudge', 'annoy', [['object-spot', 'object-tap-test', 'item-push'], ['walk-sneak', 'item-kick']], { kip: 'Knock knock!', vex: 'Oops. Gravity.' }, { kip: 'Oh no, sorry!', vex: 'Okay, that was me.' }),
    V('polish', 'none', 'help', [['object-approach', 'object-brush', 'object-polish'], ['object-inspect-close', 'object-polish', 'emotion-proud']], { kip: 'Shiny now!', orra: 'Cleaned. Better.' }),
    V('lift', 'toss', 'neutral', [['object-two-hand-lift', 'object-turn-over', 'object-drop-soft'], ['object-squat-pickup', 'object-overhead-lift', 'jump-land-heavy']], { kip: 'Heavy! Whoa!', vex: 'Easy. Totally easy.', orra: 'Mass: considerable.' }),
    V('sit', 'none', 'neutral', [['walk-short', 'idle-sleepy-dip'], ['object-approach', 'item-sleep-on']], { kip: 'Nice seat!', vex: 'My throne.' }),
    V('measure', 'none', 'help', [['object-approach', 'object-measure', 'guide-count-on-fingers']], { orra: 'Exactly this big.' }),
    V('bonk', 'knock', 'annoy', [['jump-small', 'fight-bonk-shell'], ['walk-hurry', 'silly-hit-head']], { kip: 'Ow! Hard!', vex: 'Who put that there?' }, { kip: 'Sorry, sorry!', orra: 'My error. Sorry.' }),
  ],
  light: [
    V('flick', 'toss', 'annoy', [['object-approach', 'item-hit'], ['walk-sneak', 'prank-fake-out', 'item-kick']], { vex: 'Flick. Gone.', kip: 'Oops, flew!' }, { kip: 'Sorry! Come back!', vex: 'It wanted out.' }),
    V('juggle', 'spin', 'neutral', [['object-one-hand-lift', 'item-toss-up', 'object-catch'], ['jump-pogo', 'item-toss-up', 'object-catch']], { kip: 'Look! Look!', vex: 'Watch closely.' }),
    V('blow', 'gust', 'neutral', [['idle-listen', 'emotion-curious', 'item-push'], ['walk-tip-toe', 'idle-startle-ready']], { kip: 'Pfff!' }),
    V('carry', 'pull', 'help', [['object-squat-pickup', 'object-carry-walk', 'object-place-carefully']], { kip: 'Moving it!', orra: 'Tidier here.' }),
    V('peer', 'none', 'neutral', [['object-spot', 'object-inspect-close', 'emotion-curious'], ['idle-head-tilt-left', 'object-turn-over']], { kip: 'What is it?', orra: 'Hm. Noted.' }),
  ],
  heavy: [
    V('push', 'nudge', 'annoy', [['walk-heavy', 'craft-struggle-heavy', 'item-push'], ['walk-march', 'item-push']], { kip: 'Hnnng! Move!', vex: 'Budge. Please.' }, { kip: 'Sorry! Too hard!', orra: 'Excess force. Sorry.' }),
    V('lean', 'none', 'neutral', [['object-approach', 'idle-sleepy-dip'], ['walk-short', 'idle-foot-tap']], { vex: 'Leaning. Working.' }),
    V('shoulder', 'knock', 'annoy', [['walk-hurry', 'adv-recoil', 'silly-hit-head']], { vex: 'Move it.' }, { vex: 'Fine. Sorry.', kip: 'Sorry!' }),
    V('stack', 'none', 'help', [['object-approach', 'object-place-carefully', 'emotion-proud']], { orra: 'Stacked neatly.' }),
    V('wobble', 'spin', 'neutral', [['craft-struggle-heavy', 'adv-wobble', 'fall-forward-safe']], { kip: 'Whoa-whoa!' }),
  ],
  wet: [
    V('splash', 'soak', 'annoy', [['jump-small', 'silly-bounce-off-ground'], ['walk-bouncy', 'item-hit']], { kip: 'Splash splash!', vex: 'Oops. Wet.' }, { kip: 'Sorry! Dripping!', vex: 'Not my fault.' }),
    V('sip', 'none', 'neutral', [['object-approach', 'item-taste', 'emotion-delighted']], { kip: 'Tasty water!' }),
    V('slip', 'spin', 'neutral', [['walk-hurry', 'silly-slip-fall'], ['walk-bouncy', 'fall-backward-safe']], { kip: 'Whoaaa!', vex: 'Floor was wet.' }),
    V('dab', 'none', 'help', [['object-approach', 'object-brush', 'emotion-relieved']], { orra: 'Dabbed dry.' }),
  ],
  hot: [
    V('hover', 'singe', 'neutral', [['object-approach', 'object-inspect-close', 'idle-startle-ready']], { kip: 'Warm! Cozy!', orra: 'Warm. Do not touch.' }),
    V('poke', 'ignite', 'annoy', [['object-approach', 'item-hit', 'emotion-worried'], ['walk-sneak', 'object-tap-test', 'adv-recoil']], { kip: 'Ow ow ow!', vex: 'Hot? Obviously.' }, { kip: 'Hot! Sorry!', vex: 'Okay. My bad.' }),
    V('warm', 'none', 'help', [['walk-short', 'idle-breathe', 'emotion-relieved']], { kip: 'Ahh. Toasty.' }),
    V('flee', 'none', 'neutral', [['idle-startle-ready', 'walk-hurry', 'silly-spin-out-of-control']], { kip: 'Too hot! Run!' }),
  ],
  sharp: [
    V('test', 'prick', 'annoy', [['object-approach', 'object-tap-test', 'emotion-worried'], ['walk-tip-toe', 'object-inspect-close', 'adv-recoil']], { kip: 'Ouch! Sharp!', vex: 'Sharp. Noted.' }, { kip: 'Ow! Sorry!', orra: 'I should’ve known.' }),
    V('tiptoe', 'none', 'neutral', [['walk-tip-toe', 'walk-around-item', 'emotion-relieved']], { orra: 'Carefully. Carefully.' }),
    V('wave', 'spin', 'neutral', [['object-one-hand-lift', 'object-shake-test', 'fight-parry-stick']], { kip: 'En garde!', vex: 'Duel me.' }),
    V('hand-over', 'pull', 'help', [['object-approach', 'item-present']], { kip: 'Careful. Pointy!', orra: 'Handle first. Always.' }),
  ],
  fragile: [
    V('tap', 'none', 'neutral', [['object-approach', 'object-tap-test', 'emotion-awe'], ['idle-look-down', 'object-inspect-close']], { kip: 'Clink! Pretty!', orra: 'Delicate. Very.' }),
    V('wobble', 'spin', 'annoy', [['walk-hurry', 'adv-stagger', 'craft-fail-scratch']], { kip: 'Whoops! Wobbly!' }, { kip: 'Sorry! Still whole!', vex: 'It’s fine. Mostly.' }),
    V('breathe', 'none', 'help', [['object-approach', 'object-polish', 'emotion-proud']], { kip: 'Sparkly now!' }),
    V('catch', 'none', 'help', [['jump-small', 'object-catch', 'emotion-relieved']], { kip: 'Got it! Phew!', orra: 'Caught. Barely.' }),
  ],
  alive: [
    V('sniff', 'none', 'neutral', [['object-approach', 'object-sniff-test', 'emotion-curious'], ['walk-tip-toe', 'idle-curious-cock']], { kip: 'Hello, friend!', orra: 'Alive. Fascinating.' }),
    V('boop', 'nudge', 'neutral', [['walk-sneak', 'item-hit', 'emotion-delighted']], { kip: 'Boop!', vex: 'Boop. Judge me.' }),
    V('chase', 'roll', 'annoy', [['jump-small', 'walk-hurry', 'silly-roll-across']], { kip: 'Come back!' }, { kip: 'Sorry! Wasn’t chasing!', vex: 'It started it.' }),
    V('pet', 'nuzzle', 'help', [['object-approach', 'item-hug', 'cheer-quiet-pride']], { kip: 'Good thing!', orra: 'Pleasant creature.' }),
  ],
  shiny: [
    V('gaze', 'none', 'neutral', [['object-spot', 'emotion-awe', 'idle-look-at-user'], ['walk-short', 'object-inspect-close', 'emotion-curious-delight']], { kip: 'Shiny! So shiny!', vex: 'Mine. Obviously.' }),
    V('swipe', 'pull', 'annoy', [['walk-sneak', 'prank-pocket-item', 'prank-innocent-whistle']], { vex: 'Nothing. Nothing here.' }, { vex: 'Fine. Giving it back.', kip: 'Sorry! Borrowed!' }),
    V('mirror', 'none', 'neutral', [['object-approach', 'adv-morph-expressions', 'silly-funny-faces']], { kip: 'Funny face!', vex: 'Handsome. Me.' }),
    V('clink', 'nudge', 'neutral', [['object-approach', 'object-tap-test', 'item-hit']], { orra: 'Clink. Good tone.' }),
  ],
  abstract: [
    V('ponder', 'none', 'neutral', [['object-spot', 'guide-think-pose'], ['idle-head-tilt-right', 'guide-aha', 'emotion-curious']], { kip: 'Big thought. Wow.', orra: 'There is a pattern.' }),
    V('point', 'none', 'help', [['guide-look-back-user', 'guide-point-item'], ['object-spot', 'guide-point-down']], { kip: 'This one! Maybe?', orra: 'Consider this one.' }),
    V('shrug', 'none', 'neutral', [['object-approach', 'guide-shrug-maybe', 'emotion-confused']], { vex: 'No idea. Honestly.' }),
    V('wave-at', 'none', 'neutral', [['guide-wave-over', 'emotion-delighted']], { kip: 'Hi, idea!' }),
  ],
};

/** buttons */
export const BUTTON_VERBS: Record<'button:answer' | 'button:ui', readonly Verb[]> = {
  'button:answer': [
    V('jab', 'press', 'neutral', [['walk-short', 'guide-demonstrate-tap'], ['jump-small', 'guide-demonstrate-tap', 'emotion-delighted']], { kip: 'This one! Probably!', vex: 'This one. Trust me.', orra: 'Statistically: this one.' }, { kip: 'Oops. Wrong one?', vex: 'Called it. Almost.', orra: 'Noted. Wrong. Sorry.' }),
    V('slap', 'press', 'annoy', [['walk-hurry', 'item-hit'], ['jump-big', 'fight-pillow-swat']], { kip: 'Boing! Pressed!', vex: 'Oh? Was that important?' }, { kip: 'Sorry! Slipped!', vex: 'Hand slipped.', orra: 'Misjudged. Apologies.' }),
    V('tap-rhythm', 'press', 'neutral', [['idle-foot-tap', 'guide-demonstrate-tap', 'cheer-hop-clap']], { kip: 'Tap tap tap!' }),
    V('guess', 'press', 'help', [['guide-think-pose', 'guide-point-button', 'guide-demonstrate-tap']], { kip: 'I think this.', orra: 'I believe this one.' }, { kip: 'Sorry! Guessed wrong.', orra: 'Estimate failed. Sorry.' }),
  ],
  'button:ui': [
    V('prod', 'press', 'neutral', [['walk-short', 'guide-demonstrate-tap'], ['object-approach', 'object-tap-test']], { kip: 'Ooh. A button!', vex: 'Shiny. Pressing.' }, { kip: 'Oops. Sorry!', vex: 'Wasn’t me.' }),
    V('dance-on', 'press', 'neutral', [['jump-pogo', 'item-hit', 'cheer-spin-burst']], { kip: 'Boing boing!' }),
    V('stare', 'none', 'neutral', [['idle-look-at-user', 'guide-point-button', 'emotion-curious']], { orra: 'Interesting control.' }),
    V('mash', 'press', 'annoy', [['walk-hurry', 'item-hit', 'item-hit', 'screen-repeat-clicks']], { vex: 'Click click click.', kip: 'Hee hee! Press!' }, { kip: 'Sorry! Too many!', vex: 'Okay okay. Stopping.' }),
  ],
};

/** hazards: what happens to a creature that walks into one — and what it does about it */
export interface HazardVerb { id: string; status: Status | null; mood: Mood; clips: readonly (readonly string[])[]; say?: Verb['say']; sorry?: Verb['sorry']; flee: boolean }
const H = (id: string, status: Status | null, mood: Mood, clips: string[][], flee: boolean, say?: Verb['say'], sorry?: Verb['sorry']): HazardVerb => ({ id, status, mood, clips, flee, say, sorry });
export const HAZARD_VERBS: Record<Hazard, readonly HazardVerb[]> = {
  fire: [
    H('catch-fire', 'burning', 'annoy', [['idle-startle-ready', 'adv-recoil', 'silly-spin-out-of-control', 'walk-hurry'], ['jump-big', 'adv-shake-uncontrollably', 'walk-hurry']], true, { kip: 'Hot hot hot!', vex: 'Not funny! Hot!', orra: 'Fire. Fire. Moving.' }, { kip: 'Sorry! Too close!', vex: 'Okay. Learned that.', orra: 'Misjudged distance.' }),
    H('singe-tail', 'sooty', 'neutral', [['walk-short', 'adv-recoil', 'emotion-embarrassed']], false, { kip: 'My tail! Singed!', vex: 'Smells like victory.' }),
    H('warm-hands', null, 'help', [['walk-short', 'idle-breathe', 'emotion-relieved']], false, { kip: 'Toasty!', orra: 'Warm. Pleasant.' }),
    H('roast', null, 'neutral', [['object-squat-pickup', 'item-taste', 'emotion-delighted']], false, { kip: 'Roasting something!' }),
  ],
  water: [
    H('splash-in', 'wet', 'neutral', [['jump-small', 'silly-bounce-off-ground', 'adv-shake-uncontrollably']], false, { kip: 'Splash! Brr!', vex: 'Wet. Unacceptable.' }, { kip: 'Sorry! Splashed!', vex: 'Not my fault.' }),
    H('shake-dry', 'wet', 'neutral', [['adv-shake-uncontrollably', 'emotion-relieved']], false, { kip: 'Shake shake shake!' }),
    H('paddle', null, 'help', [['walk-bouncy', 'jump-pogo', 'emotion-delighted']], false, { kip: 'Paddle paddle!' }),
  ],
  ice: [
    H('slide', 'cold', 'neutral', [['walk-hurry', 'silly-slip-fall', 'silly-roll-across']], false, { kip: 'Wheee! Slippery!', vex: 'Graceful. Planned.' }, { kip: 'Sorry! Skidded!' }),
    H('shiver', 'cold', 'neutral', [['adv-shake-uncontrollably', 'emotion-worried']], false, { kip: 'Brrr. Cold.', orra: 'Temperature: low.' }),
    H('freeze-pose', 'cold', 'annoy', [['silly-freeze-statue']], false, { vex: 'Statue. Don’t look.' }),
  ],
  electric: [
    H('zap', 'shocked', 'annoy', [['adv-recoil', 'silly-see-stars', 'adv-shake-uncontrollably']], true, { kip: 'Bzzzt! Eek!', vex: 'Tingly. Hate it.', orra: 'Shock. Fascinating. Ow.' }, { kip: 'Sorry! Zapped myself!', orra: 'Insufficient caution.' }),
    H('hair-up', 'shocked', 'neutral', [['silly-see-stars', 'silly-funny-faces']], false, { kip: 'Static! Funny hair!' }),
  ],
  spikes: [
    H('ouch', null, 'annoy', [['walk-tip-toe', 'adv-recoil', 'jump-big', 'emotion-embarrassed']], true, { kip: 'Ouch ouch ouch!', vex: 'Who put spikes?!' }, { kip: 'Sorry! Not looking!', vex: 'Okay. Fair.' }),
    H('hop-over', null, 'neutral', [['jump-long', 'jump-land-soft']], false, { kip: 'Hop! Safe!', orra: 'Cleared. Barely.' }),
  ],
  mud: [
    H('stuck', 'stuck', 'annoy', [['craft-struggle-heavy', 'adv-wobble', 'silly-stuck-upside-down']], false, { kip: 'Stuck! Squelch!', vex: 'Shoe. Gone.' }, { kip: 'Sorry! Messy!', vex: 'Not talking about it.' }),
    H('splat', 'dusty', 'neutral', [['jump-small', 'silly-slip-fall']], false, { kip: 'Splat!' }),
  ],
  wind: [
    H('blown', 'dizzy', 'neutral', [['adv-stagger', 'silly-spin-out-of-control', 'silly-dizzy']], false, { kip: 'Whoooosh!', vex: 'My hair! Rude.' }, { kip: 'Sorry! Blown over!' }),
    H('lean-in', null, 'help', [['walk-heavy', 'idle-rocking', 'emotion-proud']], false, { orra: 'Leaning in. Stable.' }),
  ],
  smoke: [
    H('cough', 'sooty', 'annoy', [['idle-startle-ready', 'adv-shake-uncontrollably', 'emotion-frustrated']], true, { kip: 'Cough! Cough!', vex: 'Smoke. Rude.', orra: 'Cough. Particulates.' }, { kip: 'Sorry! Coughing!' }),
    H('wave-away', null, 'help', [['walk-short', 'guide-gently-correct', 'emotion-relieved']], false, { kip: 'Shoo, smoke!' }),
  ],
};

export const STATUS_FX: Record<Status, { ms: number; speed: number; fx: string; clipEvery?: string }> = {
  burning: { ms: 4200, speed: 2.4, fx: 'burn' }, wet: { ms: 5200, speed: 1, fx: 'drip', clipEvery: 'adv-shake-uncontrollably' },
  cold: { ms: 4800, speed: 0.8, fx: 'frost', clipEvery: 'emotion-worried' }, shocked: { ms: 2600, speed: 1.6, fx: 'zap' },
  stuck: { ms: 3600, speed: 0.3, fx: 'mud' }, dizzy: { ms: 3000, speed: 0.7, fx: 'stars' },
  dusty: { ms: 3200, speed: 1, fx: 'dust' }, sooty: { ms: 4200, speed: 1, fx: 'soot' },
};

/** the characters' own manner: who tends to do what (weights, 1 = neutral) */
export const FLAVOUR: Record<CharacterId, Record<Mood, number>> = {
  kip: { help: 1.4, annoy: 0.8, neutral: 1 }, vex: { help: 0.6, annoy: 1.8, neutral: 1 }, orra: { help: 1.2, annoy: 0.5, neutral: 1.1 },
};

const CHARS: readonly CharacterId[] = ['kip', 'vex', 'orra'];
/** nobody sits on, leans on or body-checks something sharp or burning */
const NOT_ON_DANGEROUS = new Set(['sit', 'lean', 'bonk', 'shoulder', 'push', 'swat', 'hug', 'stack', 'wobble']);
const DANGEROUS: readonly Trait[] = ['sharp', 'hot'];
const KNOWN = new Set(CLIP_IDS);

export const HAZARDS = Object.keys(HAZARD_VERBS) as Hazard[];
export const CLASSES = Object.keys(TRAITS_OF) as RClass[];

/** Build every interaction. Each (target, verb, clip sequence, character) is one entry; unknown clips are rejected loudly. */
export function buildCatalogue(): Interaction[] {
  const out: Interaction[] = [];
  const seen = new Set<string>();
  const push = (target: TargetKind, verb: string, who: CharacterId, effect: Effect, mood: Mood, clips: readonly string[], say?: string, sorry?: string) => {
    for (const c of clips) if (!KNOWN.has(c)) throw new Error(`world catalogue: unknown clip "${c}" in ${target}/${verb}`);
    const id = `${target}|${verb}|${who}|${clips.join('>')}`;
    if (seen.has(id)) return; seen.add(id);
    out.push({ id, target, verb, who, effect, mood, clips, say, sorry, weight: FLAVOUR[who][mood] });
  };
  for (const cls of CLASSES) {
    for (const trait of TRAITS_OF[cls]) {
      const danger = TRAITS_OF[cls].some(x => DANGEROUS.includes(x));
      for (const v of VERBS[trait]) if (!(danger && NOT_ON_DANGEROUS.has(v.id))) for (const clips of v.clips) for (const who of CHARS) push(`item:${cls}`, v.id, who, v.effect, v.mood, clips, v.say?.[who], v.sorry?.[who]);
    }
  }
  for (const k of ['button:answer', 'button:ui'] as const) for (const v of BUTTON_VERBS[k]) for (const clips of v.clips) for (const who of CHARS) push(k, v.id, who, v.effect, v.mood, clips, v.say?.[who], v.sorry?.[who]);
  for (const hz of HAZARDS) for (const v of HAZARD_VERBS[hz]) for (const clips of v.clips) for (const who of CHARS) push(`hazard:${hz}`, v.id, who, 'none', v.mood, clips, v.say?.[who], v.sorry?.[who]);
  return out;
}

let cache: Interaction[] | null = null;
export const catalogue = (): Interaction[] => (cache ??= buildCatalogue());
export const forTarget = (t: TargetKind, who: CharacterId): Interaction[] => catalogue().filter(i => i.target === t && i.who === who);

/** hazard verb → the status it inflicts (looked up by interaction verb) */
export function hazardStatus(h: Hazard, verb: string): { status: Status | null; flee: boolean } {
  const v = HAZARD_VERBS[h].find(x => x.id === verb);
  return { status: v?.status ?? null, flee: !!v?.flee };
}

/** Pick one, weighted by character flavour, avoiding the ones just done. */
export function pick(list: readonly Interaction[], recent: ReadonlySet<string>, rnd: () => number = Math.random): Interaction | null {
  const pool = list.filter(i => !recent.has(i.verb + '|' + i.clips.join('>')));
  const src = pool.length ? pool : list;
  const total = src.reduce((s, i) => s + i.weight, 0);
  if (!src.length || total <= 0) return null;
  let r = rnd() * total;
  for (const i of src) { r -= i.weight; if (r <= 0) return i; }
  return src[src.length - 1];
}
