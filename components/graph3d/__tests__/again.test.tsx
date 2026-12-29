import * as THREE from 'three';
import { canDraw3D } from '@/components/space/stage';
import { nextTry, UNSTEADY_MS } from '../again';
import { drawFlat, MOST_STARS, project, type FlatView } from '../flat';

describe('asking for the 3D picture again', () => {
  it('soon at first, then with patience, and never not at all', () => {
    const waits = Array.from({ length: 12 }, (_, i) => nextTry(i, [], 1e6)); expect(waits[0]).toBeLessThan(2000); waits.slice(1).forEach((w, i) => expect(w).toBeGreaterThanOrEqual(waits[i])); expect(waits[11]).toBeLessThanOrEqual(60_000);
  });
  it('a card that lets go three times in half a minute gets a real rest; what is long ago is forgiven', () => {
    const now = 1e6; expect(nextTry(0, [now - 9000, now - 5000, now - 100], now)).toBeGreaterThan(120_000); expect(nextTry(0, [now - UNSTEADY_MS - 1, now - UNSTEADY_MS - 2, now - 100], now)).toBeLessThan(2000);
  });
  it('a browser without 3D says so instead of falling over', () => { const was = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = (() => null) as never; expect(canDraw3D()).toBe(false); HTMLCanvasElement.prototype.getContext = (() => { throw new Error('blocked'); }) as never; expect(canDraw3D()).toBe(false); HTMLCanvasElement.prototype.getContext = was; });
});

describe('the graph without a graphics card', () => {
  const camera = new THREE.PerspectiveCamera(42, 1000 / 600, 0.05, 900); camera.position.set(20, 30, 40); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  it('puts everything exactly where the 3D picture has it', () => {
    const some: [number, number, number][] = [[0, 0, 0], [5, 1, -7], [-12, 3, 9]]; for (const p of some) { const v = new THREE.Vector3(...p).project(camera), q = project(camera, 1000, 600, 0, ...p)!; expect(q.x).toBeCloseTo((v.x * 0.5 + 0.5) * 1000, 3); expect(q.y).toBeCloseTo((0.5 - v.y * 0.5) * 600, 3); }
    expect(project(camera, 1000, 600, 0, 40, 60, 80)).toBeNull(); // behind the eye
  });
  it('draws finds, lines and rings, and thins out a great catalogue instead of choking on it', () => {
    const N = 60_000, calls: Record<string, number> = {}, pen = new Proxy({}, { get: (_t, k: string) => k === 'createRadialGradient' ? () => ({ addColorStop: () => {} }) : (...a: unknown[]) => { calls[k] = (calls[k] ?? 0) + 1; for (const x of a) if (typeof x === 'number') expect(Number.isFinite(x)).toBe(true); }, set: () => true }) as CanvasRenderingContext2D;
    const pos = new Float32Array(N * 3), look = new Float32Array(N * 4), isFound = new Uint8Array(N); for (let i = 0; i < N; i++) { const a = i * 2.4, r = Math.sqrt(i) * 0.05; pos.set([Math.cos(a) * r, 0, Math.sin(a) * r], i * 3); } for (const i of [0, 1, 2]) { isFound[i] = 1; look[i * 4] = 1; } look[1] = 1;
    const view: FlatView = { pen, w: 1000, h: 600, camera, side: 0, pos, look, tint: new Float32Array(N * 3).fill(0.6), mark: new Float32Array(N), found: [0, 1, 2], isFound, ends: [[0, 1], [1, 2]], lineMark: new Float32Array(2), rings: [{ r: 6, y: -1, colour: '#abc' }], at: new THREE.Vector3(), reach: 200, near: 1, far: 1, trace: 0, stars: 1, open: 99, R: 14, floor: () => -1.7 };
    drawFlat(view); expect(calls.fillRect).toBeGreaterThan(1000); expect(calls.fillRect).toBeLessThanOrEqual(MOST_STARS + 3); expect(calls.quadraticCurveTo).toBe(2); expect(calls.arc).toBeGreaterThanOrEqual(2);
  });
});
