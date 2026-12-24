import extra from '@/data/expansion/master11000/majors.json';
import type { MajorDef } from '@/lib/world/types';

/** Great finds of the master items. They open the globe card like data/majors.json does, and never hold an era back. */
export const MASTER_MAJORS = (extra as unknown as { majors: MajorDef[] }).majors;
