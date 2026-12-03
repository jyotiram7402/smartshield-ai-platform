import { NextResponse } from 'next/server';
import { CODE_RE, loadRoom, prune, saveRoom, storeKind } from '@/lib/room-store';
import { cleanAttack, cleanConfig, roomView } from '@/app/api/room/shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: { code: string } };
const notFound = () => NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 });

/** Current room state. `?client=` marks this device as seen (written at most every 5 s). */
export async function GET(req: Request, { params }: Ctx) {
  const code = params.code.toUpperCase();
  if (!CODE_RE.test(code)) return notFound();
  try {
    const state = await loadRoom(code);
    if (!state) return notFound();
    const now = Date.now();
    const client = new URL(req.url).searchParams.get('client')?.slice(0, 40);
    if (client && now - (state.clients[client] || 0) > 5000) {
      state.clients[client] = now;
      prune(state, now);
      await saveRoom(code, state);
    }
    return NextResponse.json(roomView(code, state, storeKind(), now), { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}

/** Apply one command: launch, stop or config. */
export async function POST(req: Request, { params }: Ctx) {
  const code = params.code.toUpperCase();
  if (!CODE_RE.test(code)) return notFound();
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 }); }
  try {
    const state = await loadRoom(code);
    if (!state) return notFound();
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
    if (typeof body.clientId === 'string') state.clients[body.clientId.slice(0, 40)] = now;
    state.v += 1;
    await saveRoom(code, state);
    return NextResponse.json(roomView(code, state, storeKind(), now));
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
