/** A held piece follows the hand on a spring. On a slow screen (long frames) light things must still settle, not fly off. */
import { World } from '../world';
import { MATERIALS } from '../materials';

const make = (item: string) => {
  const world = new World(document.createElement('div'), {
    resolve: id => ({ id, n: id, vis: 'cobble', cat: 'material', era: 'origins' }),
    onImpact: () => {}, onWall: () => {}, onLand: () => {}, onZone: () => {},
  });
  world.resize(1200, 800);
  return { world, b: world.spawn(item, 400, 400, { pop: false })! };
};

describe.each([['strands'], ['fiber'], ['stone']])('holding %s', item => {
  it.each([1 / 144, 1 / 60, 1 / 30, 1 / 20])('settles under the pointer with %fs frames', dt => {
    const { world, b } = make(item);
    world.grab(b, b.x, b.y);
    world.dragTo(b, 700, 300);
    let far = 0;
    for (let t = 0; t < 3; t += dt) { world.step(dt); far = Math.max(far, Math.hypot(b.x - 700, b.y - 300)); }
    expect(far).toBeLessThanOrEqual(Math.hypot(300, 100) + 1); // never further away than it started
    expect(Math.hypot(b.x - 700, b.y - 300)).toBeLessThan(2);
  });
});

it('strands is the light, fibrous case this is about', () => {
  expect(make('strands').b.material).toBe('fibre');
  expect(MATERIALS.fibre.mass).toBeLessThan(1);
});
