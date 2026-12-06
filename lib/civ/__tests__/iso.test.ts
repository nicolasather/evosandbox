import { depthOf, footprintCorners, isoClampCamera, isoScreenToWorld, isoWorldToScreen, isoZoomAt, project, unproject, ISO_TW, ISO_TH, GL_T, GL_ELEV_DEG } from '../iso';

const view = { w: 800, h: 600 };
const map = { w: 40 * 32, h: 30 * 32 };

describe('isometric projection', () => {
  it('a tile step is a 64x32 diamond', () => {
    const o = project(0, 0);
    const ex = project(32, 0);
    const ey = project(0, 32);
    expect(ex.x - o.x).toBe(ISO_TW / 2);
    expect(ex.y - o.y).toBe(ISO_TH / 2);
    expect(ey.x - o.x).toBe(-ISO_TW / 2);
    expect(ey.y - o.y).toBe(ISO_TH / 2);
  });
  it('unproject inverts project', () => {
    for (const [x, y] of [[0, 0], [100, 40], [1279, 959], [640, 480]]) {
      const p = project(x, y);
      const w = unproject(p.x, p.y);
      expect(w.x).toBeCloseTo(x, 6);
      expect(w.y).toBeCloseTo(y, 6);
    }
  });
  it('screen picking round-trips through the camera at any zoom', () => {
    for (const zoom of [1, 1.5, 2, 4]) {
      const cam = { cx: 600, cy: 400, zoom };
      const s = isoWorldToScreen(cam, view, 700, 350);
      const w = isoScreenToWorld(cam, view, s.x, s.y);
      expect(w.x).toBeCloseTo(700, 5);
      expect(w.y).toBeCloseTo(350, 5);
    }
  });
  it('the camera centre is drawn at the screen centre', () => {
    const cam = { cx: 321, cy: 654, zoom: 2 };
    const s = isoWorldToScreen(cam, view, 321, 654);
    expect(s.x).toBeCloseTo(400); expect(s.y).toBeCloseTo(300);
  });
  it('clamping keeps the centre on the map and is idempotent', () => {
    const c = isoClampCamera({ cx: -5000, cy: 99999, zoom: 2 }, view, map);
    expect(c.cx).toBeGreaterThanOrEqual(0); expect(c.cx).toBeLessThanOrEqual(map.w);
    expect(c.cy).toBeGreaterThanOrEqual(0); expect(c.cy).toBeLessThanOrEqual(map.h);
    expect(isoClampCamera(c, view, map)).toEqual(c);
  });
  it('zooming keeps the world point under the cursor', () => {
    const cam = { cx: 640, cy: 480, zoom: 1 };
    const before = isoScreenToWorld(cam, view, 500, 200);
    const z = isoZoomAt(cam, view, map, 2, 500, 200);
    const after = isoScreenToWorld(z, view, 500, 200);
    expect(z.zoom).toBe(2);
    expect(after.x).toBeCloseTo(before.x, 3); expect(after.y).toBeCloseTo(before.y, 3);
  });
  it('depth grows toward the viewer and footprint corners form a rhombus', () => {
    expect(depthOf(5, 5)).toBeGreaterThan(depthOf(4, 5));
    const c = footprintCorners(2, 3, 2, 2);
    expect(c).toHaveLength(4);
    expect(c[0].x).toBe(c[2].x); // top and bottom corners of a square footprint share x
    expect(c[2].y - c[0].y).toBe(64); // 2x2 tiles: diamond is 128 wide and 64 tall
    expect(c[1].x - c[3].x).toBe(128);
  });

  describe('3D tilt (GL_T)', () => {
    it('GL_T is the sine of the elevation and lies in the spec 35-45 degree band', () => {
      expect(GL_ELEV_DEG).toBeGreaterThanOrEqual(35); expect(GL_ELEV_DEG).toBeLessThanOrEqual(45);
      expect(GL_T).toBeCloseTo(Math.sin((GL_ELEV_DEG * Math.PI) / 180), 10);
    });
    it('project and unproject round-trip at the 3D tilt', () => {
      for (const [x, y] of [[0, 0], [120, 40], [640, 480], [31.5, 999]]) {
        const p = project(x, y, GL_T); const w = unproject(p.x, p.y, GL_T);
        expect(w.x).toBeCloseTo(x, 6); expect(w.y).toBeCloseTo(y, 6);
      }
    });
    it('the camera centre maps to the view centre and zoom keeps the point under the cursor', () => {
      const cam = { cx: 640, cy: 480, zoom: 1.5 };
      const o = isoWorldToScreen(cam, view, 640, 480, GL_T); expect(o.x).toBeCloseTo(view.w / 2); expect(o.y).toBeCloseTo(view.h / 2);
      const before = isoScreenToWorld(cam, view, 500, 200, GL_T);
      const z = isoZoomAt(cam, view, map, 3, 500, 200, GL_T); const after = isoScreenToWorld(z, view, 500, 200, GL_T);
      expect(after.x).toBeCloseTo(before.x, 3); expect(after.y).toBeCloseTo(before.y, 3);
    });
    it('clamping at the 3D tilt is idempotent and keeps the centre on the map', () => {
      const c = isoClampCamera({ cx: -5000, cy: 99999, zoom: 2 }, view, map, 80, GL_T);
      expect(c.cx).toBeGreaterThanOrEqual(0); expect(c.cy).toBeLessThanOrEqual(map.h);
      expect(isoClampCamera(c, view, map, 80, GL_T)).toEqual(c);
    });
  });
});
