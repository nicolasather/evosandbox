/* Entry of the Supabase edge function. Bundled into supabase/functions/online/index.js by tools/online/build.ts. */
// @ts-expect-error resolved by Deno when the function runs
import { createClient } from 'npm:@supabase/supabase-js@2';
import { referee } from '../../lib/online/server';
import { Book } from '../../lib/online/table';

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Promise<Response>): void };
const db = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
/** The site the game runs on: the referee's book lies beside the players' data, one for each version of the catalogue. */
const SITE = Deno.env.get('ONLINE_SITE') ?? 'https://evosandbox.vercel.app';

/** the newest two versions are kept open */
let books: { v: string; b: Promise<Book | null> }[] = [];
async function fetchBook(v: string): Promise<Book | null> {
  const r = await fetch(`${SITE}/play-data/${v}/referee.bin.gz`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`book ${v}: ${r.status}`);
  const raw = new Uint8Array(await r.arrayBuffer());
  return new Book(raw[0] === 0x1f && raw[1] === 0x8b ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : raw);
}
function book(v: string): Promise<Book | null> {
  const had = books.find(x => x.v === v); if (had) return had.b;
  const b = fetchBook(v), forget = () => { books = books.filter(x => x.b !== b); };
  books = [...books.slice(-1), { v, b }];
  b.then(x => { if (!x) forget(); }, forget);
  return b;
}

Deno.serve(async req => {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (req.method !== 'POST') return new Response('{"error":"bad_request"}', { status: 405, headers });
  try {
    const { status, body } = await referee(await req.text(), async (fn, args) => {
      const { data, error } = await db.rpc(fn, args);
      if (error) throw error;
      return data;
    }, book);
    return new Response(JSON.stringify(body), { status, headers });
  } catch (e) {
    console.error('[online]', (e as Error)?.message);
    return new Response('{"error":"server"}', { status: 500, headers });
  }
});
