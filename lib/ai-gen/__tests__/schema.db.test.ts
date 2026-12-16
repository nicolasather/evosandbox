/** @jest-environment node */
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SQL = readFileSync(join(process.cwd(), 'supabase/migrations/20261216000001_ai_items.sql'), 'utf8');

const opened: PGlite[] = [];
async function fresh() {
  const db = new PGlite();
  opened.push(db);
  // The migration grants to anon when that role exists; Supabase has it, PGlite does not.
  await db.exec("CREATE ROLE anon NOLOGIN");
  await db.exec(SQL);
  return db;
}

const item = (id: string, name: string, status = 'ready', svg: string | null = '<svg/>') =>
  `INSERT INTO ai_gen.items (id, name, family_id, color_hex, svg_2d, status) VALUES ('${id}', '${name}', '01', '#AABBCC', ${svg === null ? 'NULL' : `'${svg}'`}, '${status}')`;

async function expectFail(p: Promise<unknown>) {
  await expect(p).rejects.toThrow();
}

describe('ai_gen schema (M1)', () => {
  afterAll(() => Promise.all(opened.map(d => d.close())).then(() => undefined));
  test('migration applies and is idempotent', async () => {
    const db = await fresh();
    await expect(db.exec(SQL)).resolves.toBeDefined();
  });

  test('accepts a valid ready item and recipe', async () => {
    const db = await fresh();
    await db.exec(item('ai-flint-blade', 'Flint Blade'));
    await db.exec("INSERT INTO ai_gen.recipes (item_a, item_b, result_item_id) VALUES ('ai-flint-blade', 'ai-flint-blade', 'ai-flint-blade')");
    const r = await db.query('SELECT count(*)::int AS n FROM ai_gen.recipes');
    expect(r.rows[0]).toEqual({ n: 1 });
  });

  test('rejects ready item without SVG', async () => {
    const db = await fresh();
    await expectFail(db.exec(item('ai-no-art', 'No Art', 'ready', null)));
  });

  test('pending item may have no SVG yet', async () => {
    const db = await fresh();
    await expect(db.exec(item('ai-pending-1', 'Pending One', 'pending', null))).resolves.toBeDefined();
  });

  test('item name is unique among ready items, case-insensitive', async () => {
    const db = await fresh();
    await db.exec(item('ai-a-one', 'Clay Bowl'));
    await expectFail(db.exec(item('ai-a-two', 'clay bowl')));
  });

  test('a rejected draft does not block its name', async () => {
    const db = await fresh();
    await db.exec(item('ai-d-one', 'Ash Cake', 'rejected', null));
    await expect(db.exec(item('ai-d-two', 'Ash Cake'))).resolves.toBeDefined();
  });

  test('id, family and colour are checked', async () => {
    const db = await fresh();
    await expectFail(db.exec("INSERT INTO ai_gen.items (id,name,family_id,color_hex) VALUES ('bad id','X','01','#AABBCC')"));
    await expectFail(db.exec("INSERT INTO ai_gen.items (id,name,family_id,color_hex) VALUES ('ai-ok-one','X','41','#AABBCC')"));
    await expectFail(db.exec("INSERT INTO ai_gen.items (id,name,family_id,color_hex) VALUES ('ai-ok-two','Y','01','blue')"));
  });

  test('recipe pair must be stored sorted, so (A,B) and (B,A) cannot both exist', async () => {
    const db = await fresh();
    await db.exec(item('ai-p-a', 'Pa'));
    await db.exec(item('ai-p-b', 'Pb'));
    await expectFail(db.exec("INSERT INTO ai_gen.recipes (item_a,item_b,result_item_id) VALUES ('ai-p-b','ai-p-a','ai-p-a')"));
    await db.exec("INSERT INTO ai_gen.recipes (item_a,item_b,result_item_id) VALUES ('ai-p-a','ai-p-b','ai-p-a')");
    await expectFail(db.exec("INSERT INTO ai_gen.recipes (item_a,item_b,result_item_id) VALUES ('ai-p-a','ai-p-b','ai-p-b')"));
  });

  test('same pair with different action is a different recipe', async () => {
    const db = await fresh();
    await db.exec(item('ai-q-a', 'Qa'));
    await db.exec(item('ai-q-b', 'Qb'));
    await db.exec("INSERT INTO ai_gen.recipes (item_a,item_b,action,result_item_id) VALUES ('ai-q-a','ai-q-b','','ai-q-a')");
    await expect(db.exec("INSERT INTO ai_gen.recipes (item_a,item_b,action,result_item_id) VALUES ('ai-q-a','ai-q-b','grind','ai-q-a')")).resolves.toBeDefined();
  });

  test('cannot delete an item that a recipe produces', async () => {
    const db = await fresh();
    await db.exec(item('ai-r-a', 'Ra'));
    await db.exec(item('ai-r-b', 'Rb'));
    await db.exec("INSERT INTO ai_gen.recipes (item_a,item_b,result_item_id) VALUES ('ai-r-a','ai-r-b','ai-r-a')");
    await expectFail(db.exec("DELETE FROM ai_gen.items WHERE id = 'ai-r-a'"));
  });

  test('only one active job per recipe (concurrent players)', async () => {
    const db = await fresh();
    await db.exec("INSERT INTO ai_gen.jobs (item_a,item_b,status) VALUES ('ai-x','ai-y','queued')");
    await expectFail(db.exec("INSERT INTO ai_gen.jobs (item_a,item_b,status) VALUES ('ai-x','ai-y','running')"));
    await db.exec("UPDATE ai_gen.jobs SET status='failed'");
    await expect(db.exec("INSERT INTO ai_gen.jobs (item_a,item_b,status) VALUES ('ai-x','ai-y','queued')")).resolves.toBeDefined();
  });

  test('RLS is on for all three tables', async () => {
    const db = await fresh();
    const r = await db.query<{ relname: string; relrowsecurity: boolean }>(
      "SELECT relname, relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname='ai_gen' AND relkind='r' ORDER BY relname");
    expect(r.rows.every(x => x.relrowsecurity)).toBe(true);
    expect(r.rows.map(x => x.relname)).toEqual(['items', 'jobs', 'recipes']);
  });
});
