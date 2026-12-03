import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { CODE_RE, countViewers, loadRoom, prune, saveRoom, storeKind } from '@/lib/room-store';
import { cleanAttack, cleanConfig, roomView } from '@/app/api/room/shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: { code: string } };
const notFound = () => NextResponse.json({ ok: false, error: 'not_found' }, { status: 404, headers: { 'cache-control': 'no-store' } });

function sameKey(a: unknown, b: unknown) {
  if (typeof a !== 'string' || typeof b !== 'string' || !b || a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/**
 * Current room state. Every phone polls the same URL, so Vercel's CDN may serve
 * it for up to 1 s: a full room of phones costs about one database read a second.
 */
export async function GET(_req: Request, { params }: Ctx) {
  const code = params.code.toUpperCase();
  if (!CODE_RE.test(code)) return notFound();
  try {
    const state = await loadRoom(code);
    if (!state) return notFound();
    const now = Date.now();
    prune(state, now);
    const viewers = await countViewers(code);
    return NextResponse.json(roomView(code, state, storeKind(), viewers, now), {
      headers: { 'cache-control': 'no-store', 'cdn-cache-control': 'public, s-maxage=1, stale-while-revalidate=1' },
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500, headers: { 'cache-control': 'no-store' } });
  }
}

/** Presenter commands: launch, stop or config. Needs the room's host key. */
export async function POST(req: Request, { params }: Ctx) {
  const code = params.code.toUpperCase();
  if (!CODE_RE.test(code)) return notFound();
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 }); }
  try {
    const state = await loadRoom(code);
    if (!state) return notFound();
    if (!sameKey(body.hostKey, state.hostKey)) return NextResponse.json({ ok: false, error: 'not_presenter' }, { status: 403 });
    const now = Date.now();
    prune(state, now);
    if (body.type === 'launch') {
      const a = cleanAttack(body.attack, now);
      if (!a) return NextResponse.json({ ok: false, error: 'invalid_attack' }, { status: 400 });
      state.attacks = state.attacks.filter((x) => x.siteId !== a.siteId).concat(a);
    } else if (body.type === 'stop') {
      const siteId = String(body.siteId || '');
      state.attacks = state.attacks.filter((x) => x.siteId !== siteId);
    } else if (body.type === 'config') {
      const patch = cleanConfig(body.patch);
      if (!patch) return NextResponse.json({ ok: false, error: 'invalid_config' }, { status: 400 });
      const prev = state.config || {};
      state.config = { ...prev, ...patch, ...(patch.weights ? { weights: { ...((prev.weights as object) || {}), ...(patch.weights as object) } } : {}) };
    } else {
      return NextResponse.json({ ok: false, error: 'unknown_command' }, { status: 400 });
    }
    state.v += 1;
    await saveRoom(code, state);
    return NextResponse.json(roomView(code, state, storeKind(), await countViewers(code), now));
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
