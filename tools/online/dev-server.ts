/* The online referee on this computer, with a real PostgreSQL in memory: nothing leaves the machine.
   `npx tsx tools/online/dev-server.ts`, then `ONLINE_URL=http://127.0.0.1:8787/ npm run dev`. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { PGlite } from '@electric-sql/pglite';
import { referee, type Books, type Rpc } from '../../lib/online/server';
import { Book } from '../../lib/online/table';

export async function localRpc(): Promise<{ db: PGlite; rpc: Rpc }> {
  const db = new PGlite();
  await db.exec('create role anon; create role authenticated; create role service_role;');
  for (const f of readdirSync('supabase/online').sort()) await db.exec(readFileSync(`supabase/online/${f}`, 'utf8'));
  const rpc: Rpc = async (fn, args) => {
    const k = Object.keys(args);
    const q = await db.query<{ r: unknown }>(`select public.${fn}(${k.map((n, i) => `${n} => $${i + 1}`).join(', ')}) as r`, Object.values(args));
    return q.rows[0].r;
  };
  return { db, rpc };
}

/** The books that tools/play-data/build.ts wrote on this computer. */
const books = new Map<string, Book>();
export const localBooks: Books = async v => {
  const f = `public/play-data/${v}/referee.bin`;
  if (!books.has(v) && existsSync(f)) books.set(v, new Book(new Uint8Array(readFileSync(f))));
  return books.get(v) ?? null;
};

if (process.argv[1]?.endsWith('dev-server.ts')) {
  void localRpc().then(({ rpc }) => createServer((req, res) => {
    let text = '';
    req.on('data', c => { text += c; });
    req.on('end', () => referee(text, rpc, localBooks).then(
      r => { res.writeHead(r.status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(r.body)); },
      e => { console.error(e); res.writeHead(500); res.end('{"error":"server"}'); }));
  }).listen(8787, '127.0.0.1', () => console.log('online referee: http://127.0.0.1:8787/')));
}
