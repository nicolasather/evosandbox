import { writeFileSync } from 'fs';
import db from '@/data/db.json';
import { FAMILIES, classifyItem, familyInfo, familyOf } from '../classify';
import { DEFAULT_BY_CAT, TAG_FAMILY, NAME_FAMILY, TIE_ORDER } from '../rules';

type Node = { id: string; n: string; cat: string; tags: string[] };
const nodes = (db as unknown as { nodes: Node[] }).nodes;

describe('40 visual families', () => {
  it('loads all 40 families with ids 01..40, a name and at least one palette colour', () => {
    expect(FAMILIES).toHaveLength(40);
    FAMILIES.forEach((f, i) => {
      expect(f.id).toBe(String(i + 1).padStart(2, '0'));
      expect(f.name.length).toBeGreaterThan(3);
      expect(f.palette.length).toBeGreaterThan(0);
      f.palette.forEach(p => expect(p.hex).toMatch(/^#[0-9A-F]{6}$/));
    });
  });
  it('every rule points at a real family', () => {
    const ids = new Set(FAMILIES.map(f => f.id));
    for (const [, [f]] of Object.entries(TAG_FAMILY)) expect(ids.has(f)).toBe(true);
    for (const f of Object.keys(NAME_FAMILY)) expect(ids.has(f)).toBe(true);
    for (const f of Object.values(DEFAULT_BY_CAT)) expect(ids.has(f)).toBe(true);
    for (const f of TIE_ORDER) expect(ids.has(f)).toBe(true);
    expect(new Set(TIE_ORDER).size).toBe(TIE_ORDER.length);
  });
  it('gives every one of the items exactly one valid family', () => {
    expect(nodes.length).toBeGreaterThan(2900);
    for (const n of nodes) {
      const c = classifyItem(n);
      expect(familyInfo(c.family)).toBeDefined();
    }
  });
  it('is deterministic: classifying twice, in any order, gives the same family', () => {
    const a = nodes.map(n => classifyItem(n).family);
    const b = [...nodes].reverse().map(n => classifyItem(n).family).reverse();
    expect(b).toEqual(a);
    expect(familyOf(nodes[0])).toBe(a[0]);
  });
  it('routes well-known items to the family the brief names', () => {
    const f = (id: string) => classifyItem(nodes.find(n => n.id === id)!).family;
    expect(f('stone')).toBe('01');
    expect(f('stone_flake')).toBe('02');
    expect(f('fiber')).toBe('05');
    expect(f('glass')).toBe('23');
    expect(f('copper')).toBe('20');
    expect(f('trade')).toBe('39');
    expect(f('music')).toBe('38');
  });
  it('keeps the unclassified fallback rare', () => {
    const fallback = nodes.filter(n => classifyItem(n).score === 0);
    expect(fallback.length / nodes.length).toBeLessThan(0.03);
  });
  it('uses every one of the 40 families at least once', () => {
    const used = new Set(nodes.map(n => classifyItem(n).family));
    const unused = FAMILIES.filter(f => !used.has(f.id)).map(f => f.id);
    expect(unused).toEqual([]);
  });
  if (process.env.FAMILY_REPORT) {
    it('writes the audit report', () => {
      const rows = FAMILIES.map(f => ({ f, items: nodes.filter(n => classifyItem(n).family === f.id) }));
      const fb = nodes.filter(n => classifyItem(n).score === 0);
      const md = ['# Family classification report', '', `Items: ${nodes.length}. Families: ${FAMILIES.length}. Fallback to category default: ${fb.length}.`, '', '| Family | Name | Items | Examples |', '|---|---|---:|---|',
        ...rows.map(r => `| ${r.f.id} | ${r.f.name} | ${r.items.length} | ${r.items.slice(0, 5).map(i => i.id).join(', ')} |`), '', '## Fallback items', '', ...fb.map(n => `- ${n.id} (${n.cat}) -> ${classifyItem(n).family}`)].join('\n');
      writeFileSync('docs/visual-redesign/family-report.md', md + '\n');
      writeFileSync('/tmp/family-detail.tsv', nodes.map(n => { const c = classifyItem(n); return `${n.id}\t${n.n}\t${n.cat}\t${c.family}\t${c.score}\t${c.why.join(' ')}`; }).join('\n'));
    });
  }
});

import art from '@/data/art.json';
import { fallbackFor, validateArtMarkup } from '../art';

describe('art safety net', () => {
  it('accepts a normal drawing and rejects broken or unsafe ones', () => {
    expect(validateArtMarkup('<g><path d="M0 0 L5 5"/></g>')).toBeNull();
    expect(validateArtMarkup('')).toBe('empty');
    expect(validateArtMarkup('<g></g>')).toBe('no drawn shape');
    expect(validateArtMarkup('<g><path d="M0 0"></g>')).toBe('unbalanced tags');
    expect(validateArtMarkup('<g><script>1</script><path d="M0 0"/></g>')).toBe('forbidden element or attribute');
    expect(validateArtMarkup('<path d="M0 0" onclick="x()"/>')).toBe('forbidden element or attribute');
    expect(validateArtMarkup('<path d="M NaN 0"/>')).toBe('invalid number in path');
  });
  it('every shipped item drawing is valid (so no item needs the family fallback today)', () => {
    const bad = Object.entries(art as Record<string, string>).filter(([, m]) => validateArtMarkup(m) !== null).map(([id]) => id);
    expect(bad).toEqual([]);
  });
  it('the fallback is stable and always names a real sheet quadrant', () => {
    for (const n of nodes.slice(0, 200)) {
      const f = classifyItem(n).family;
      const a = fallbackFor(n.id, f)!; const b = fallbackFor(n.id, f)!;
      expect(a).toEqual(b);
      expect(a.sheet).toMatch(/^\/assets\/visual-reference\/families\/family-\d\d-.*\.png$/);
      expect([0, 1]).toContain(a.qx); expect([0, 1]).toContain(a.qy);
    }
  });
});
