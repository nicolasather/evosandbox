import type { Engine } from '@/lib/engine';
import { landmarksAt, landmarksOf, levelsOf } from '@/lib/kardashev/features';
import { kardashev, worldAt } from '@/lib/kardashev';
import { liveK } from '@/lib/kardashev/live';
import type { EarthScene } from './scene';

const synced = new WeakSet<EarthScene>();

/** Make the model show what the player has made. `made` looks back: only those discoveries count; `ahead` shows a world the
 *  player has not reached yet.
 *  The first time there is nothing to grow from, so it simply appears as it is. */
export function syncEarth(scene: EarthScene, engine: Engine, opts: { instant?: boolean; made?: ReadonlySet<string>; ahead?: number } = {}): void {
  const live = liveK(engine);
  const found = opts.made ?? live.found;
  const state = opts.ahead !== undefined ? worldAt(live.model, opts.ahead) : opts.made ? kardashev(live.model, found) : live.state;
  scene.setState(levelsOf(state), opts.ahead !== undefined ? landmarksAt(state.k) : landmarksOf(found, state.k), opts.instant || !synced.has(scene), opts.ahead === undefined);
  synced.add(scene);
  const majors = engine.majorsFound().filter(m => m.precision !== 'unlocated' && found.has(m.id));
  scene.setOrigins(majors.map(m => ({ id: m.id, name: m.name, lat: m.lat, lon: m.lon })), majors.length ? majors[majors.length - 1].id : null);
}
