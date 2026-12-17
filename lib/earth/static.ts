import manifestFile from '@/data/earth/assets.manifest.json';
import { validateManifest, type ManifestResult } from './manifest';

/** The manifest as shipped. Client-safe (a JSON import); file-existence is checked by the tests, not at runtime. */
export const earthManifest: ManifestResult = validateManifest(manifestFile);
