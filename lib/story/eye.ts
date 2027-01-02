import type { Guest } from '@/components/galaxy/engine';

/** The galaxy tells a guest where the eye is; the marks of the story listen. One for each galaxy that is shown. */
type Draw = Guest['frame'];
export interface Eye { guest: Guest; listen: (f: Draw | null) => void }
export function newEye(): Eye { let f: Draw | null = null; return { guest: { init() {}, hover() {}, press() {}, frame: o => f?.(o) }, listen: g => { f = g; } }; }
