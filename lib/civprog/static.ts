import { playDb } from '@/lib/processing';
import majorsFile from '@/data/majors.json';
import { MASTER_MAJORS } from '@/lib/expansion/master/majors';
import { FUTURE_MAJORS } from '@/lib/expansion/future/majors';
import { staticClassTable } from '@/lib/classification/static';
import { buildProgressionData } from './graph';
import type { ProgressionData } from './types';

/** Progression data for the game as played, built once. Reads data only; never writes it. */
let cached: ProgressionData | null = null;
export function staticProgressionData(): ProgressionData {
  if (!cached) {
    const classes = staticClassTable();
    cached = buildProgressionData(playDb, id => classes.get(id), [...(majorsFile as { majors: { id: string; required: boolean; tier?: string }[] }).majors, ...MASTER_MAJORS, ...FUTURE_MAJORS]);
  }
  return cached;
}
