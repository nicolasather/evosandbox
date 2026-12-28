/* The finished game database, packed for the browser. tools/play-data/build.ts packs it once at build time, so the player's
   computer no longer merges, filters and re-counts the data on every visit; lib/play/load.ts unpacks it. Unpacking must give
   back exactly the database the pipeline made (lib/play/__tests__/codec.test.ts). No game data is changed here. */
import { compile } from '../processing/overlay';
import type { ProcessingData } from '../processing/types';
import type { Db, Discovery } from '../types';
import type { ArtRef } from '../expansion/master/art';

type Row = Record<string, unknown>;
/** A column: the values themselves, or (when they repeat) a table and each row's place in it; -1 = the item has no such field. */
type Column = { r: unknown[] } | { t: unknown[]; i: number[] };

export interface PackedDb {
  meta: Row;
  proc: Row | null;
  states: Discovery[];
  id: string[];
  cols: Record<string, Column>;
  /** Per item: number of recipes, then for each its length and the pieces, as distance back from the item. */
  rec: (number | string)[];
  via: [number, Discovery['via']][];
  /** Positions of the items added by the expansion (EXPANSION_IDS). */
  extra: number[];
}

export interface PackedArt { text: Record<string, string>; refs: [string, ArtRef][]; /** [item, the item whose drawing it shows] */ same?: [string, string][] }

/** Built from other fields when unpacking, or stored on their own. */
const SPECIAL = new Set(['id', 'rec', 'uses', 'via']);

function column(rows: Row[], key: string): Column {
  const table: unknown[] = [], at = new Map<string, number>(), index: number[] = [];
  let missing = false;
  for (const row of rows) {
    const v = row[key];
    if (v === undefined) { index.push(-1); missing = true; continue; }
    const k = JSON.stringify(v);
    let i = at.get(k);
    if (i === undefined) { i = table.length; table.push(v); at.set(k, i); }
    index.push(i);
  }
  return !missing && table.length > rows.length / 2 ? { r: rows.map(row => row[key]) } : { t: table, i: index };
}

export function packDb(db: Db, expansionIds: ReadonlySet<string>): PackedDb {
  const { nodes, states = [], proc, ...meta } = db;
  const rows = nodes as unknown as Row[];
  const keys = new Set<string>();
  for (const row of rows) for (const k in row) if (!SPECIAL.has(k) && row[k] !== undefined) keys.add(k);
  const at = new Map<string, number>([...nodes, ...states].map((n, i) => [n.id, i]));
  const rec: (number | string)[] = [];
  nodes.forEach((n, k) => {
    rec.push(n.rec.length);
    for (const r of n.rec) { rec.push(r.length); for (const id of r) { const j = at.get(id); rec.push(j === undefined ? id : k - j); } }
  });
  let packedProc: Row | null = null;
  if (proc) {
    // the lookups are rebuilt by compile(); the recipe edits are already folded into the items
    const rest = { ...proc } as unknown as Row;
    delete rest.stateIds; delete rest.byFrom; delete rest.byOut; delete rest.capSet;
    packedProc = { ...rest, recipes: { add: [], retire: [] } };
  }
  return {
    meta: meta as unknown as Row,
    proc: packedProc,
    states,
    id: nodes.map(n => n.id),
    cols: Object.fromEntries([...keys].map(k => [k, column(rows, k)])),
    rec,
    via: nodes.flatMap((n, i) => (n.via ? [[i, n.via] as [number, Discovery['via']]] : [])),
    extra: nodes.flatMap((n, i) => (expansionIds.has(n.id) ? [i] : [])),
  };
}

/* Fields are set by name on purpose. Adding this many through `row[key]` turns every item into a slow "dictionary" object in the
   browser (V8's limit for keyed adds), and then everything that reads items, the Graph most of all, runs slower. */
function put(row: Row, key: string, v: unknown): void {
  switch (key) {
    case 'no': row.no = v; break;
    case 'n': row.n = v; break;
    case 'era': row.era = v; break;
    case 'cat': row.cat = v; break;
    case 'date': row.date = v; break;
    case 'ds': row.ds = v; break;
    case 'rar': row.rar = v; break;
    case 'l1': row.l1 = v; break;
    case 'l2': row.l2 = v; break;
    case 'l3': row.l3 = v; break;
    case 'ev': row.ev = v; break;
    case 'src': row.src = v; break;
    case 'tags': row.tags = v; break;
    case 'vis': row.vis = v; break;
    case 'caution': row.caution = v; break;
    case 'depth': row.depth = v; break;
    case 'need': row.need = v; break;
    case 'hidden': row.hidden = v; break;
    case 'stone_age_tier': row.stone_age_tier = v; break;
    case 'primitive': row.primitive = v; break;
    case 'confidence': row.confidence = v; break;
    case 'artifactType': row.artifactType = v; break;
    case 'visualArchetype': row.visualArchetype = v; break;
    case 'museum': row.museum = v; break;
    case 'decomposition': row.decomposition = v; break;
    case 'modeMeta': row.modeMeta = v; break;
    case 'physicalProperties': row.physicalProperties = v; break;
    case 'tradeImportance': row.tradeImportance = v; break;
    case 'historical': row.historical = v; break;
    case 'regions': row.regions = v; break;
    case 'rar_src': row.rar_src = v; break;
    case 'props': row.props = v; break;
    case 'recipe_state': row.recipe_state = v; break;
    case 'future': row.future = v; break;
    case 'group': row.group = v; break;
    default: row[key] = v; // a new field: add a line for it above
  }
}

export function unpackDb(p: PackedDb): { db: Db; expansionIds: string[] } {
  const rows: Row[] = p.id.map(id => ({ id }));
  for (const [key, col] of Object.entries(p.cols)) {
    if ('r' in col) { col.r.forEach((v, i) => { put(rows[i], key, v); }); continue; }
    col.i.forEach((t, i) => {
      if (t < 0) return;
      const v = col.t[t];
      // lists (tags, sources) are copied: no two items share one
      put(rows[i], key, Array.isArray(v) ? v.slice() : v);
    });
  }
  const nodes = rows as unknown as Discovery[];
  const stateIds = p.states.map(s => s.id);
  let at = 0;
  nodes.forEach((n, k) => {
    const count = p.rec[at++] as number;
    const rec: string[][] = new Array(count);
    for (let r = 0; r < count; r++) {
      const length = p.rec[at++] as number;
      const pieces: string[] = new Array(length);
      for (let i = 0; i < length; i++) {
        const v = p.rec[at++];
        if (typeof v === 'string') pieces[i] = v;
        else { const j = k - v; pieces[i] = j < p.id.length ? p.id[j] : stateIds[j - p.id.length]; }
      }
      rec[r] = pieces;
    }
    n.rec = rec;
  });
  for (const [i, via] of p.via) nodes[i].via = via;
  // what each thing goes into, counted the same way the pipeline counts it (lib/era-rule, lib/processing/overlay)
  const uses = new Map<string, Set<string>>();
  const link = (from: string, to: string) => { let s = uses.get(from); if (!s) uses.set(from, s = new Set()); s.add(to); };
  for (const n of nodes) { for (const r of n.rec) for (const i of r) link(i, n.id); if (n.via) for (const v of n.via) link(v.from, n.id); }
  for (const s of p.states) if (s.via) for (const v of s.via) link(v.from, s.id);
  for (const n of nodes) { const s = uses.get(n.id); n.uses = s ? [...s] : []; }
  for (const n of p.states) { const s = uses.get(n.id); n.uses = s ? [...s] : []; }
  const db = { ...p.meta, nodes, states: p.states, ...(p.proc ? { proc: compile(p.proc as unknown as ProcessingData) } : {}) } as unknown as Db;
  return { db, expansionIds: p.extra.map(i => p.id[i]) };
}
