import { autoRotate, clampLat, clampZoom, degPerPixel, focusOn, HOME, layerLayout, lerpView, MAX_ZOOM, maxLat, MIN_ZOOM, normalise, pinInLayer, rotateBy, wrapLon, zoomBy } from '../view';

describe('Earth view math', () => {
  it('wraps longitude into [-180, 180)', () => {
    expect(wrapLon(190)).toBe(-170);
    expect(wrapLon(-190)).toBe(170);
    expect(wrapLon(180)).toBe(-180);
    expect(wrapLon(540)).toBe(-180);
    expect(wrapLon(0)).toBe(0);
  });
  it('clamps zoom, and latitude to what keeps the picture filling the stage', () => {
    expect(clampZoom(0.1)).toBe(MIN_ZOOM);
    expect(clampZoom(99)).toBe(MAX_ZOOM);
    expect(clampZoom(NaN)).toBe(1);
    expect(maxLat(1)).toBe(0);
    expect(maxLat(2)).toBe(45);
    expect(clampLat(80, 2)).toBe(45);
    expect(clampLat(-80, 2)).toBe(-45);
    expect(clampLat(30, 1)).toBe(0);
  });
  it('normalises garbage', () => {
    expect(normalise({ lon: NaN, lat: NaN, zoom: NaN })).toEqual(HOME);
  });
  it('rotates and zooms within limits; zooming out pulls the latitude back inside', () => {
    expect(rotateBy(HOME, 200).lon).toBe(-160);
    const close = focusOn(60, 10, 4);
    expect(close.lat).toBe(60);
    expect(zoomBy(close, 1 / 10).lat).toBe(0);           // zoom 1: latitude must be 0
    expect(zoomBy(HOME, 100).zoom).toBe(MAX_ZOOM);
  });
  it('auto-rotate advances with time and wraps', () => {
    expect(autoRotate(HOME, 10, 3).lon).toBe(30);
    expect(autoRotate({ ...HOME, lon: 179 }, 1, 3).lon).toBe(-178);
  });
  it('interpolates the short way across the date line, and eases between the endpoints', () => {
    const a = { lon: 170, lat: 0, zoom: 1 };
    const b = { lon: -170, lat: 0, zoom: 1 };
    expect(lerpView(a, b, 0)).toEqual(a);
    expect(lerpView(a, b, 1).lon).toBeCloseTo(-170, 9);
    expect(lerpView(a, b, 0.5).lon).toBeCloseTo(-180, 9);   // halfway across the line, not through 0
    expect(lerpView(HOME, focusOn(40, 30, 4), 1)).toEqual(focusOn(40, 30, 4));
    const mid = lerpView(HOME, focusOn(40, 30, 4), 0.5);
    expect(mid.zoom).toBeGreaterThan(1);
    expect(mid.zoom).toBeLessThan(4);
    expect(lerpView(HOME, focusOn(40, 30, 4), 2)).toEqual(focusOn(40, 30, 4)); // t clamped
  });
  it('lays the panorama out so the chosen place is in the middle of the stage', () => {
    // zoom 1, lon 0: the middle tile's centre (fx 0.5) must be at the stage centre: tx = (1/2 - 1 - 0.5)/3 = -1/3
    expect(layerLayout(HOME)).toEqual({ widthPct: 300, heightPct: 100, txPct: ((0.5 - 1 - 0.5) / 3) * 100, tyPct: 0 });
    // a place is drawn at its pin position; the pin must land at the centre of the stage after the translation
    for (const v of [focusOn(40, 30, 4), focusOn(-20, -100, 2), focusOn(0, 179, 1)]) {
      const L = layerLayout(v);
      const pin = pinInLayer(v.lat, v.lon, 1);
      const x = (pin.leftPct / 100) * L.widthPct + L.txPct * (L.widthPct / 100);  // % of stage width
      const y = (pin.topPct / 100) * L.heightPct + L.tyPct * (L.heightPct / 100); // % of stage height
      expect(x).toBeCloseTo(50, 6);
      expect(y).toBeCloseTo(50, 6);
    }
  });
  it('the layer always covers the stage (no edge shows) at every zoom and latitude limit', () => {
    for (const zoom of [1, 1.7, 3, 6]) for (const lat of [-90, 0, 90]) for (const lon of [-180, -90, 0, 90, 179.9]) {
      const L = layerLayout({ lon, lat, zoom });
      const top = (L.tyPct / 100) * L.heightPct;               // % of stage height
      expect(top).toBeLessThanOrEqual(1e-9);
      expect(top + L.heightPct).toBeGreaterThanOrEqual(100 - 1e-9);
      const left = (L.txPct / 100) * L.widthPct;
      expect(left).toBeLessThanOrEqual(1e-9);
      expect(left + L.widthPct).toBeGreaterThanOrEqual(100 - 1e-9);
    }
  });
  it('pins repeat in three tiles, and dragging speed shrinks with zoom', () => {
    expect(pinInLayer(0, 0, 0).leftPct).toBeCloseTo(50 / 3, 9);
    expect(pinInLayer(0, 0, 2).leftPct - pinInLayer(0, 0, 0).leftPct).toBeCloseTo(200 / 3, 9);
    expect(degPerPixel(800, 400, 4).lon).toBeCloseTo(degPerPixel(800, 400, 1).lon / 4, 9);
  });
});
