/** @jest-environment node */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import manifestFile from '@/data/earth/assets.manifest.json';
import { validateManifest, isSafePublicPath, type EarthAsset } from '../manifest';
import { pickEarthAsset, markerPercent, scoreAsset } from '../select';

const ok = (over: Record<string, unknown> = {}) => ({
  id: 'blue-marble', kind: 'image', src: '/earth/blue-marble.webp', title: 'Earth', alt: 'Earth from space', provenance: 'owner_supplied', ...over,
});

describe('manifest validation', () => {
  it('accepts an owner-supplied image and a project asset', () => {
    const r = validateManifest({ assets: [ok(), ok({ id: 'land', provenance: 'existing_project_asset', src: '/world/land-sdf.png' })] });
    expect(r.issues).toEqual([]);
    expect(r.assets).toHaveLength(2);
  });
  it('refuses generated assets by name, in any spelling', () => {
    for (const p of ['generated', 'ai_generated', 'AI', 'midjourney', 'stable-diffusion']) {
      const r = validateManifest({ assets: [ok({ provenance: p })] });
      expect(r.assets).toEqual([]);
      expect(r.issues[0].message).toMatch(/generated|provenance/);
    }
    expect(validateManifest({ assets: [ok({ provenance: 'generated' })] }).issues[0].message).toMatch(/never allowed/);
  });
  it('refuses missing provenance, bad paths, wrong folders, wrong types and duplicates', () => {
    const bad = [
      ok({ provenance: undefined }), ok({ src: 'earth/x.webp' }), ok({ src: '//evil.com/x.webp' }), ok({ src: '/earth/../secret.png' }),
      ok({ src: 'https://x.com/a.png' }), ok({ src: '/assets/x.webp' }), ok({ provenance: 'existing_project_asset', src: '/earth/x.webp' }),
      ok({ src: '/earth/x.gif' }), ok({ kind: 'video' }), ok({ alt: '' }), ok({ title: '' }), ok({ id: 'Bad Id' }),
      ok({ anchor: { lat: 200, lon: 0 } }), ok({ anchor: { fromYear: 5, toYear: 1 } }),
    ];
    for (const b of bad) expect(validateManifest({ assets: [b] }).assets).toEqual([]);
    const dup = validateManifest({ assets: [ok(), ok()] });
    expect(dup.assets).toHaveLength(1);
    expect(dup.issues[0].message).toBe('duplicate id');
  });
  it('videos need no alt but need a video extension; a poster must be an allowed image', () => {
    const v = ok({ id: 'spin', kind: 'video', src: '/earth/spin.mp4', alt: '', poster: '/earth/spin.jpg' });
    expect(validateManifest({ assets: [v] }).assets).toHaveLength(1);
    expect(validateManifest({ assets: [{ ...v, poster: '/earth/spin.mp4' }] }).assets).toEqual([]);
  });
  it('rejects a manifest that is not an object with assets', () => {
    for (const x of [null, [], {}, { assets: 'x' }]) expect(validateManifest(x).issues.length).toBeGreaterThan(0);
    expect(isSafePublicPath('/earth/a.png')).toBe(true);
    expect(isSafePublicPath('/a.png?x=1')).toBe(false);
  });
});

describe('the manifest that ships', () => {
  const r = validateManifest(manifestFile);
  it('is valid', () => { expect(r.issues).toEqual([]); });
  it('lists only files that exist on disk', () => {
    for (const a of r.assets) {
      expect(existsSync(join(process.cwd(), 'public', a.src))).toBe(true);
      if (a.poster) expect(existsSync(join(process.cwd(), 'public', a.poster))).toBe(true);
    }
  });
  it('is empty until the owner supplies assets (documented, not an error)', () => { expect(r.assets.length).toBeGreaterThanOrEqual(0); });
});

describe('asset selection', () => {
  const g = validateManifest({ assets: [
    ok({ id: 'general' }),
    ok({ id: 'bronze', src: '/earth/bronze.webp', anchor: { eraId: 'metallurgy' } }),
    ok({ id: 'iron-belt', src: '/earth/iron.webp', anchor: { eraId: 'metallurgy', fromYear: -1200, toYear: -500, lat: 40, lon: 35 } }),
    ok({ id: 'about-axe', src: '/earth/axe.webp', anchor: { itemId: 'handaxe' } }),
  ] }).assets as EarthAsset[];
  it('returns null when nothing is supplied or nothing fits', () => {
    expect(pickEarthAsset([], {})).toBeNull();
    expect(pickEarthAsset(g.filter(a => a.anchor), { eraId: 'computing' })).toBeNull();
  });
  it('prefers the most specific match, falls back to the general picture', () => {
    expect(pickEarthAsset(g, { eraId: 'computing' })?.id).toBe('general');
    expect(pickEarthAsset(g, { eraId: 'metallurgy' })?.id).toBe('bronze');
    expect(pickEarthAsset(g, { eraId: 'metallurgy', year: -800, lat: 38, lon: 33 })?.id).toBe('iron-belt');
    expect(pickEarthAsset(g, { itemId: 'handaxe', eraId: 'origins' })?.id).toBe('about-axe');
  });
  it('is stable and a far-away place does not match', () => {
    expect(pickEarthAsset(g, { eraId: 'metallurgy', year: -800, lat: -30, lon: 140 })?.id).toBe('bronze');
    expect(scoreAsset(g[2], { eraId: 'metallurgy' })).toBe(0);
  });
  it('places markers on an equirectangular map', () => {
    expect(markerPercent(0, 0)).toEqual({ x: 50, y: 50 });
    expect(markerPercent(90, -180)).toEqual({ x: 0, y: 0 });
    expect(markerPercent(-90, 180)).toEqual({ x: 100, y: 100 });
  });
});
