import '../../expansion/envOn';
import renamed from '@/data/name-fix/renamed.json';
import { playDb } from '../../processing/assemble';
import { EXTRA_ART } from '../../processing/art';
import { BASE_ART } from '../../play/baseArt';
import { SAME_ART } from '../renamed';

const items = renamed.items as unknown as Record<string, [string, string, string]>;
const things = renamed.things as Record<string, string>;
const byId = new Map(playDb.nodes.map(n => [n.id, n]));

describe('items whose name was no thing', () => {
  it('shows the new name and text on every one of them', () => {
    const bad = Object.entries(items).filter(([id, [name, thing]]) => byId.get(id)?.n !== name || byId.get(id)?.l1 !== things[thing]).map(([id]) => id);
    expect(bad).toEqual([]);
  });

  it('gives no name to two items', () => {
    const seen = new Map<string, number>();
    for (const n of playDb.nodes) seen.set(n.n.toLowerCase(), (seen.get(n.n.toLowerCase()) ?? 0) + 1);
    expect(Object.values(items).filter(([name]) => seen.get(name.toLowerCase())! > 1).map(r => r[0])).toEqual([]);
  });

  it('borrows a drawing that exists and is not from a later time', () => {
    const none = [...SAME_ART].filter(([id, other]) => !(EXTRA_ART[other] ?? BASE_ART[other]) || EXTRA_ART[id] !== (EXTRA_ART[other] ?? BASE_ART[other])).map(([id]) => id);
    expect(none).toEqual([]);
    // the whole Stone Age before 12,000 BCE counts as one time
    const late = [...SAME_ART].filter(([id, other]) => byId.get(other)!.ds > Math.max(byId.get(id)!.ds, -12_000)).map(([id]) => id);
    expect(late).toEqual([]);
  });
});
