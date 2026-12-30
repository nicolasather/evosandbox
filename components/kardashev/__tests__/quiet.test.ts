import * as THREE from 'three';
import { rests } from '../quiet';
import { sphere } from '../sphere';

describe('sphere', () => {
  it.each([[8, 5], [56, 36], [300, 220]])('is the three.js sphere, number for number (%i x %i)', (across, down) => {
    const mine = sphere(across, down), theirs = new THREE.SphereGeometry(1, across, down);
    expect(Array.from(mine.index!.array)).toEqual(Array.from(theirs.index!.array));
    for (const name of ['position', 'normal', 'uv']) {
      const a = mine.getAttribute(name).array, b = theirs.getAttribute(name).array;
      expect(a.length).toBe(b.length);
      let off = 0; for (let i = 0; i < a.length; i++) off = Math.max(off, Math.abs(a[i] - b[i]));
      expect(off).toBeLessThan(1e-6);
    }
  });
});

describe('rests', () => {
  const card = (answers: boolean[]) => ({ SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 3, fenceSync: jest.fn(() => ({})), flush: jest.fn(), isContextLost: () => false, getSyncParameter: jest.fn(() => (answers.shift() ?? true ? 3 : 0)), deleteSync: jest.fn() });
  it('does not hold up anybody who waits for the Earth', async () => {
    const gl = card([]); await rests({ on: false }, gl as unknown as WebGL2RenderingContext)(true);
    expect(gl.fenceSync).not.toHaveBeenCalled();
  });
  it('waits until the card is done, asking now and then', async () => {
    const gl = card([false, false, true]); await rests({ on: true }, gl as unknown as WebGL2RenderingContext)(true);
    expect(gl.getSyncParameter).toHaveBeenCalledTimes(3); expect(gl.deleteSync).toHaveBeenCalledTimes(1);
  });
  it('stops waiting as soon as somebody wants the Earth', async () => {
    const calm = { on: true }, gl = card(Array(500).fill(false)); setTimeout(() => { calm.on = false; }, 40);
    const from = Date.now(); await rests(calm, gl as unknown as WebGL2RenderingContext)(true);
    expect(Date.now() - from).toBeLessThan(1000);
  });
});
