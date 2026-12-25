import ART_JSON from '@/data/art.json';
/** data/art.json. In the browser next.config.ts swaps this for ./baseArt.browser: the drawings arrive with the packed data. */
export const BASE_ART = ART_JSON as Record<string, string>;
