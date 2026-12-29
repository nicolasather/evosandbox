import { playDb } from '@/lib/processing';
import majorsFile from '@/data/majors.json';
import { MASTER_MAJORS } from '@/lib/expansion/master/majors';
import { AGE_MAJORS } from '@/lib/ages';
import { FUTURE_MAJORS } from '@/lib/expansion/future/majors';
import { staticClassTable } from '@/lib/classification/static';
import { giveWhole } from './index';
import { playTables } from '@/lib/play/tables';
import { buildProgressionData, packedProgressionData } from './graph';
import type { ProgressionData } from './types';

/** Progression data for the game as played, built once. Reads data only; never writes it. */
let cached: ProgressionData | null = null;
export function staticProgressionData(): ProgressionData {
  if (!cached) {
    const majors = [...(majorsFile as { majors: { id: string; required: boolean; tier?: string }[] }).majors, ...MASTER_MAJORS, ...AGE_MAJORS, ...FUTURE_MAJORS], ready = playTables();
    const classes = staticClassTable();
    cached = ready ? packedProgressionData(playDb, ready.index, ready.classAt, majors) : buildProgressionData(playDb, id => classes.get(id), majors);
    if (ready) giveWhole(cached, ready.whole);
  }
  return cached;
}
