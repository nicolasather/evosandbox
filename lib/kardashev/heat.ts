/* WASTE HEAT. All the power that is used ends as heat. Tom Murphy (Do the Math) reckons that some 7,000 TW, about 350 times today's power, are the most that
   the Earth could send away again: an ESTIMATE, and the game says so. One sign, no rule: nothing in the game stops here. Past Type I the power is used in space. */
import { wattsOf } from './index';

export const HEAT_LIMIT = 7e15;
export interface Heat { /** 0..1 of what the Earth can bear */ share: number; text: string }
export function heatOf(k: number): Heat {
  const share = Math.min(1, wattsOf(k) / HEAT_LIMIT), p = share * 100;
  return { share, text: share >= 1 ? 'Full. New power is used in space.' : p < 0.01 ? 'Next to nothing' : `${p < 1 ? +p.toPrecision(1) : Math.round(p)}%` };
}
