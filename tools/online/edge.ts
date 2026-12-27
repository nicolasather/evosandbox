/* Entry of the Supabase edge function. Bundled into supabase/functions/online/index.js by tools/online/build.ts. */
// @ts-expect-error resolved by Deno when the function runs
import { createClient } from 'npm:@supabase/supabase-js@2';
import { referee } from '../../lib/online/server';

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Promise<Response>): void };
const db = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

Deno.serve(async req => {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (req.method !== 'POST') return new Response('{"error":"bad_request"}', { status: 405, headers });
  try {
    const { status, body } = await referee(await req.text(), async (fn, args) => {
      const { data, error } = await db.rpc(fn, args);
      if (error) throw error;
      return data;
    });
    return new Response(JSON.stringify(body), { status, headers });
  } catch (e) {
    console.error('[online]', (e as Error)?.message);
    return new Response('{"error":"server"}', { status: 500, headers });
  }
});
