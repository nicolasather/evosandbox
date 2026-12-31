import type { Kit, Model } from '../kit';
import * as beasts from './beasts';
import * as crawl from './crawl';
import * as ground from './ground';
import * as matter from './matter';
import type { Family } from './matter';
import * as micro from './micro';
import * as plants from './plants';
import * as swim from './swim';
import { LARGE } from '../large';
import { SMALL } from '../small';
import { buildings } from './build';
import { own, person, real } from './real';
import * as sky from './sky';
import { run, things } from './things';

const { N: _n, eyes: _e, fur: _f, below: _b, ...onLand } = beasts, { fin: _i, ringed: _r, ...inWater } = swim; void [_n, _e, _f, _b, _i, _r];
export const FAMILIES: Record<string, Family> = { ...matter, ...micro, ...onLand, ...inWater, ...crawl, ...plants, ...ground, made: run({ ...things, ...buildings }), real, own, person, ...sky, first: (k, [id]) => (SMALL[id] ?? LARGE[id])(k) };
/** "fish:shark,#6a6660" → the model */
export const make = (k: Kit, spec: string): Model => { const [kind, rest] = spec.split(/:(.*)/s), f = FAMILIES[kind]; if (!f) throw new Error(`no family ${kind}`); return f(k, rest ? rest.split(',') : []); };
