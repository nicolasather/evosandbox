import { DEFAULT_UI, parseUiPrefs, serializeUiPrefs } from '../uiPrefs';

describe('map style preference (3D view)', () => {
  it('new players get the real 3D view', () => { expect(DEFAULT_UI.style).toBe('3d'); expect(parseUiPrefs(null).style).toBe('3d'); });
  it('a save from before the 3D view that stored diorama moves to 3D once', () => {
    expect(parseUiPrefs(JSON.stringify({ ...DEFAULT_UI, style: 'diorama' })).style).toBe('3d');
  });
  it('an explicit later choice of any view sticks across reloads', () => {
    for (const style of ['3d', 'diorama', 'classic'] as const) expect(parseUiPrefs(serializeUiPrefs({ ...DEFAULT_UI, style })).style).toBe(style);
  });
  it('unknown values fall back to 3D and never throw', () => {
    expect(parseUiPrefs(JSON.stringify({ style: 'banana' })).style).toBe('3d');
    expect(parseUiPrefs('{not json').style).toBe('3d');
  });
});

describe('gloss preference', () => {
  it('defaults to on and survives a round trip', () => {
    expect(DEFAULT_UI.gloss).toBe(true);
    const off = parseUiPrefs(serializeUiPrefs({ ...DEFAULT_UI, gloss: false }));
    expect(off.gloss).toBe(false); expect(parseUiPrefs('{}').gloss).toBe(true);
  });
});

describe('painted art preference', () => {
  it('defaults to on and survives a round trip', () => {
    expect(DEFAULT_UI.art).toBe(true);
    const off = parseUiPrefs(serializeUiPrefs({ ...DEFAULT_UI, art: false }));
    expect(off.art).toBe(false); expect(parseUiPrefs('{}').art).toBe(true);
  });
});
