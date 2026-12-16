import { NextResponse } from 'next/server';
import { getResolver } from '@/lib/ai-gen/server';
import { PairError } from '@/lib/ai-gen/pair';

export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 1024;

/** POST { a, b, action? } -> { kind, itemId?, source?, reason? }. Never returns internal errors. */
export async function POST(req: Request) {
  const len = Number(req.headers.get('content-length') ?? '0');
  if (len > MAX_BODY_BYTES) return NextResponse.json({ kind: 'invalid' }, { status: 413 });
  let body: { a?: unknown; b?: unknown; action?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ kind: 'invalid' }, { status: 400 });
  }
  const action = body.action ?? '';
  if (typeof body.a !== 'string' || typeof body.b !== 'string' || typeof action !== 'string') {
    return NextResponse.json({ kind: 'invalid' }, { status: 400 });
  }
  try {
    const resolver = await getResolver();
    const result = await resolver.resolve(body.a, body.b, action);
    const status = result.kind === 'unavailable' ? 503 : result.kind === 'pending' ? 202 : 200;
    return NextResponse.json(result, { status, headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    if (err instanceof PairError) return NextResponse.json({ kind: 'invalid' }, { status: 400 });
    console.error('[ai-gen] route', (err as Error)?.message ?? 'error');
    return NextResponse.json({ kind: 'unavailable', reason: 'store_error' }, { status: 503 });
  }
}
