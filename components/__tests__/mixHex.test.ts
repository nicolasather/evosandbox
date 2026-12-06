import { mixHex } from '../FamilyBadge';

describe('mixHex (family palette tint for the item drawing)', () => {
  it('returns resolved #rrggbb colours the canvas plate can read', () => {
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(mixHex('#ff0000', '#0000ff', 1)).toBe('#ff0000');
    expect(mixHex('#ff0000', '#0000ff', 0)).toBe('#0000ff');
  });
  it('falls back to the bone colour for a malformed input instead of throwing', () => {
    expect(mixHex('nope', '#E9E5DD', 1)).toBe('#e9e5dd');
  });
});
