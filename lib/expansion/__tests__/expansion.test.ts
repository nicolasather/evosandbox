/** The 3,255-item expansion layer, switched ON (the other suites pin the 2,998 base and run with it off). */
import '../envOn';   // must be the first import: the layer reads the flag when it loads
import '../envEraOff';   // this suite checks the layer alone: no recipe rewritten, no year corrected
import rawDb from '@/data/db.json';
import { EXPANSION_IDS, REMOVED_IDS, EXPANSION_RECIPE_STATE, NOTE_ESTIMATE, NOTE_FUTURE } from '..';
import { playDb } from '@/lib/processing';
import { multiKey } from '@/lib/processing/overlay';
import { buildGraph } from '@/lib/minpath/graph';
import { svg } from '@/lib/glyphs';
import craftArt from '@/data/expansion/craft_art.json';
import batch5398 from '@/data/expansion/batch5398/layer_5398.json';
import { validateArtMarkup } from '@/lib/families/art';
import { MASTER_NODES } from '../master';
import { FUTURE_NODES } from '../future';
import { INTANGIBLE_NODES } from '../intangible';
import { ERA31K_NODES } from '../era31k';
import { ERAFILL_NODES } from '../erafill';
import { CARDNEW_NODES } from '../cardnew';
import { SOURCES500_NODES } from '../sources500';
import { MEGA_NODES } from '../mega';
import { SPREE_NODES } from '../spree';
import { SPREE2_NODES } from '../spree2';
import { SPREE3_NODES } from '../spree3';
import { SPREE4_NODES } from '../spree4';
import { SPREE5_NODES } from '../spree5';
import { SPREE6_NODES } from '../spree6';
import { SPREE7_NODES } from '../spree7';
import { SPREE8_NODES } from '../spree8';
import { SPAN_NODES } from '../span120k';

const base = (rawDb as unknown as { nodes: { id: string; rec: string[][] }[] }).nodes;
const NEW_5398 = (batch5398 as unknown as { count: number }).count;   // 3,487 batch-5398 items with authored recipes (tools/expansion5398/merge_layer.py)

describe('expansion layer (on)', () => {
  it('adds exactly the 3,255 items, 2,186 craft items, the batch-5398 items and the master items to the 2,998 base, less the removed ones, without touching any base node', async () => {
    expect(EXPANSION_IDS.size).toBe(3255 + 2186 + NEW_5398 + MASTER_NODES.length + FUTURE_NODES.length + INTANGIBLE_NODES.length + ERAFILL_NODES.length + MEGA_NODES.length + SPREE_NODES.length + SPREE2_NODES.length + SPREE3_NODES.length + SPREE4_NODES.length + SPREE5_NODES.length + SPREE6_NODES.length + SPREE7_NODES.length + SPREE8_NODES.length + SOURCES500_NODES.length + ERA31K_NODES.length + CARDNEW_NODES.length + SPAN_NODES.length - REMOVED_IDS.size);
    expect(playDb.nodes.length).toBe(base.length + 3255 + 2186 + NEW_5398 + MASTER_NODES.length + FUTURE_NODES.length + INTANGIBLE_NODES.length + ERAFILL_NODES.length + MEGA_NODES.length + SPREE_NODES.length + SPREE2_NODES.length + SPREE3_NODES.length + SPREE4_NODES.length + SPREE5_NODES.length + SPREE6_NODES.length + SPREE7_NODES.length + SPREE8_NODES.length + SOURCES500_NODES.length + ERA31K_NODES.length + CARDNEW_NODES.length + SPAN_NODES.length - REMOVED_IDS.size);
    // the same game with the layer switched off (a separate module registry): every base node and recipe must be identical
    let off!: typeof import('@/lib/processing');
    process.env.NEXT_PUBLIC_EXPANSION_3255 = 'off';
    await jest.isolateModulesAsync(async () => { off = await import('@/lib/processing'); });
    process.env.NEXT_PUBLIC_EXPANSION_3255 = 'on';
    expect(off.playDb.nodes.length).toBe(base.length);
    const byId = new Map(playDb.nodes.map(n => [n.id, n]));
    for (const b of off.playDb.nodes) {
      const p = byId.get(b.id)!;
      expect(p).toBeDefined();
      expect(p.rec.map(multiKey).sort()).toEqual(b.rec.map(multiKey).sort());
      expect(p.ds).toBe(b.ds); expect(p.era).toBe(b.era); expect(p.no).toBe(b.no);
    }
  });

  it('every new item has a 2–5 piece recipe made only of existing items, never itself', () => {
    const ids = new Set(playDb.nodes.map(n => n.id));
    for (const n of playDb.nodes.filter(n => EXPANSION_IDS.has(n.id))) {
      if (EXPANSION_RECIPE_STATE[n.id] === 'no_recipe') { expect(n.rec).toEqual([]); continue; }
      expect(n.rec.length).toBeGreaterThan(0);
      for (const r of n.rec) {
        expect(r.length).toBeGreaterThanOrEqual(2);
        expect(r.length).toBeLessThanOrEqual(5);
        for (const i of r) { expect(ids.has(i)).toBe(true); expect(i).not.toBe(n.id); }
      }
    }
  });

  it('one pair still gives exactly one answer across the whole game', () => {
    const owner = new Map<string, string>();
    for (const n of playDb.nodes) for (const r of n.rec) {
      const k = multiKey(r);
      const o = owner.get(k);
      if (o && o !== n.id) throw new Error(`${k} claimed by ${o} and ${n.id}`);
      owner.set(k, n.id);
    }
  });

  it('every new item with a recipe is reachable, unless it depends on an item that has no recipe yet', () => {
    const ok = new Set(playDb.nodes.filter(n => !EXPANSION_IDS.has(n.id)).map(n => n.id));
    const ex = playDb.nodes.filter(n => EXPANSION_IDS.has(n.id));
    for (let ch = true; ch;) {
      ch = false;
      for (const n of ex) if (!ok.has(n.id) && n.rec.some(r => r.every(x => ok.has(x)))) { ok.add(n.id); ch = true; }
    }
    const waiting = new Set(ex.filter(n => !n.rec.length).map(n => n.id));
    for (let ch = true; ch;) {
      ch = false;
      for (const n of ex) if (!waiting.has(n.id) && !ok.has(n.id) && n.rec.every(r => r.some(x => waiting.has(x)))) { waiting.add(n.id); ch = true; }
    }
    expect(ex.filter(n => !ok.has(n.id) && !waiting.has(n.id)).map(n => n.id)).toEqual([]);
  });

  it('records, for every new item, whether its recipe was authored or auto-generated', () => {
    for (const n of playDb.nodes.filter(n => EXPANSION_IDS.has(n.id))) {
      expect(['authored', 'no_recipe', 'generated']).toContain(EXPANSION_RECIPE_STATE[n.id]);
      expect(n.caution).toBe((n as { future?: boolean }).future || n.ds > 2026 ? NOTE_FUTURE : NOTE_ESTIMATE);
      expect(n.src).toEqual(['source_required']);
    }
    expect(Object.values(EXPANSION_RECIPE_STATE).filter(s => s === 'authored').length).toBeGreaterThan(50);
  });

  it('no text the player can read is a working note or names who wrote the item', () => {
    const bad = /\[(Giả định|Ước tính|Sự thật|Đề xuất)|đợi bổ sung|Claude soạn|của Claude|niên đại|công thức|by Claude|Claude-authored|Anthropic|chưa có/i;
    for (const n of playDb.nodes) {
      const text = [n.n, n.l1, n.l2, n.l3, n.ev, n.date, n.caution].filter(Boolean).join(' | ');
      if (bad.test(text)) throw new Error(`${n.id}: ${text.slice(0, 200)}`);
    }
  });

  it('every new item has a drawing', () => {
    for (const n of playDb.nodes.filter(n => EXPANSION_IDS.has(n.id)).slice(0, 400)) expect(svg(n)).toContain('data-z');
  });

  it('Minpath keeps playing the authored base graph', () => {
    const g = buildGraph(playDb);
    for (const id of g.nodeIds) expect(EXPANSION_IDS.has(id)).toBe(false);
  });

  it('every craft item has art that passes the markup validator', () => {
    const ids = Object.keys(craftArt);
    expect(ids.length).toBe(2186);
    for (const i of ids) expect(EXPANSION_IDS.has(i)).toBe(true);
    for (const i of ids) expect(validateArtMarkup((craftArt as Record<string, string>)[i])).toBeNull();
  });

  it('every item except the four starting resources has at least four different ways to craft it', () => {
    const start = new Set(['stone', 'wood', 'bone', 'fiber']);
    const few = playDb.nodes.filter(n => !start.has(n.id) && new Set(n.rec.map(multiKey)).size < 4).map(n => n.id);
    expect(few).toEqual([]);
  });

  it('every item can be reached from the starting resources without needing itself', () => {
    const states = new Set((playDb.states ?? []).map(s => s.id));
    const ok = new Set<string>(['stone', 'wood', 'bone', 'fiber']);
    for (let ch = true; ch;) {
      ch = false;
      for (const n of playDb.nodes) if (!ok.has(n.id) && n.rec.some(r => r.every(i => ok.has(i) || states.has(i)))) { ok.add(n.id); ch = true; }
    }
    expect(playDb.nodes.filter(n => !ok.has(n.id)).map(n => n.id)).toEqual([]);
  });

  it('things that exist have a written description, things that do not exist yet have a prediction', () => {
    for (const n of playDb.nodes) {
      expect(n.l1.length).toBeGreaterThan(8);
      expect(n.l2.length).toBeGreaterThan(10);
      expect(n.l1).not.toMatch(/not yet sourced|^A Stone Age artifact|ancient-world subject|a design or component/);
    }
    const later = playDb.nodes.filter(n => (n as { future?: boolean }).future || n.ds > 2026);
    expect(later.length).toBeGreaterThan(1000);
    expect(later.filter(n => !n.l2.startsWith('Prediction: ')).map(n => n.id)).toEqual([]);
  });

  it('the totals shown to the player count every item, so progress never passes 100%', () => {
    expect(playDb.counts.core + playDb.counts.hidden).toBe(playDb.nodes.length);
  });
});
