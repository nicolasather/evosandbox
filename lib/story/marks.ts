/** The marks one can carve into what is left for the next one. Lines in a square of 40. */
export const MARKS: readonly { name: string; d: string }[] = [
  { name: 'three knocks', d: 'M8 20h12M25 20h3M33 20h3' }, { name: 'a hexagon', d: 'M20 5l13 7.5v15L20 35 7 27.5v-15z' }, { name: 'a hand', d: 'M12 34V18M12 18l-5-6M15 18V6M20 18V4M25 18V7M28 34V20l6-6M12 34h16' }, { name: 'a sun', d: 'M20 13a7 7 0 1 0 .1 0M20 3v5M20 32v5M3 20h5M32 20h5M8 8l4 4M28 28l4 4M32 8l-4 4M12 28l-4 4' },
  { name: 'waves', d: 'M4 14q4-6 8 0t8 0 8 0 8 0M4 26q4-6 8 0t8 0 8 0 8 0' }, { name: 'a star', d: 'M20 4l4 11 12 1-9 8 3 12-10-7-10 7 3-12-9-8 12-1z' }, { name: 'nine lines', d: 'M5 10v20M9 10v20M13 10v20M17 10v20M21 10v20M25 10v20M29 10v20M33 10v20M37 10v20' }, { name: 'a door', d: 'M10 36V12q0-8 10-8t10 8v24zM25 22v1' },
  { name: 'a ladder', d: 'M13 4v32M27 4v32M13 11h14M13 20h14M13 29h14' }, { name: 'a spiral', d: 'M20 20q3-3 5 1t-4 7-11-3 1-14 17 0 3 18-12 8' }, { name: 'a knot', d: 'M3 26Q20 4 26 18t-12 8 2-12 21 12' }, { name: 'a small house', d: 'M6 20L20 7l14 13M10 17v18h20V17M17 35v-9h6v9' },
];
/** what one can leave: the four things the game begins with */
export const GIFTS = ['stone', 'wood', 'bone', 'fiber'] as const;
