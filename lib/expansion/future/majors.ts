import extra from '@/data/expansion/future7000/majors.json';
import type { MajorDef } from '@/lib/world/types';

/** Great finds among the 7,000 later items. Nearly all lie ahead: the card says that they are guesses. They never hold an era back. */
export const FUTURE_MAJORS = (extra as unknown as { majors: MajorDef[] }).majors;
