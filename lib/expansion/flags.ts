/** On in the shipped game. Off under Jest unless NEXT_PUBLIC_EXPANSION_3255=on: the existing suites pin the 2,998-item base
 *  (counts, ids, one pair = one answer), and the expansion has its own suite (lib/expansion/__tests__). */
export const EXPANSION_ENABLED: boolean = process.env.NEXT_PUBLIC_EXPANSION_3255 === 'on'
  || (process.env.NEXT_PUBLIC_EXPANSION_3255 !== 'off' && process.env.NODE_ENV !== 'test');

export const NOTE_ESTIMATE = 'The date is an estimate.';
export const NOTE_FUTURE = 'This is a guess about the future.';
