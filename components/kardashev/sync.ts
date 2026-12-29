import type { Engine } from '@/lib/engine';
import { landmarksOf, levelsOf } from '@/lib/kardashev/features';
import { kardashev, type KState } from '@/lib/kardashev';
import { liveK } from '@/lib/kardashev/live';
import type { EarthScene } from './scene';

const synced = new WeakSet<EarthScene>();

/** Make the model show what the player has made. `made` looks back: only those discoveries count.
 *  The first time there is nothing to grow from, so it simply appears as it is. */
export function syncEarth(scene: EarthScene, engine: Engine, opts: { instant?: boolean; made?: Pick<ReadonlySet<string>, 'has'>; state?: KState } = {}): void {
  const live = liveK(engine);
  const found = opts.made ?? live.found;
  const state = opts.state ?? (opts.made ? kardashev(live.model, opts.made as ReadonlySet<string>) : live.state);
  scene.setState(levelsOf(state), landmarksOf(found, state.k), opts.instant || !synced.has(scene));
  synced.add(scene);
  const majors = engine.majorsFound().filter(m => m.precision !== 'unlocated' && found.has(m.id));
  scene.setOrigins(majors.map(m => ({ id: m.id, name: m.name, lat: m.lat, lon: m.lon })), majors.length ? majors[majors.length - 1].id : null);
}
