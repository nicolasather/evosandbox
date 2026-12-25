'use client';

import { PlayGate } from '../PlayGate';

const loadGallery = () => import('./Gallery').then(m => m.Gallery);

/** The lab draws game items, so it waits for the drawings like the game does. */
export function GalleryGate() {
  return <PlayGate load={loadGallery} />;
}
