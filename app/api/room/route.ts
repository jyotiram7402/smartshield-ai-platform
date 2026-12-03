import { NextResponse } from 'next/server';
import { loadRoom, newCode, newHostKey, saveRoom, storeKind, type RoomState } from '@/lib/room-store';
import { cleanAttack, cleanConfig, roomView } from '@/app/api/room/shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Start a live demo: a new room seeded with the presenter's attacks and shield
 * settings. The response carries the host key, which only the presenter keeps.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty body is fine */ }
  const now = Date.now();
  const attacks = (Array.isArray(body.attacks) ? body.attacks : []).map((a) => cleanAttack(a, now)).filter((a) => a !== null);
  const state: RoomState = { v: 1, hostKey: newHostKey(), attacks, config: cleanConfig(body.config), updatedAt: now };
  try {
    let code = newCode();
    for (let i = 0; i < 5 && (await loadRoom(code)); i++) code = newCode();
    await saveRoom(code, state);
    return NextResponse.json({ ...roomView(code, state, storeKind(), 0, now), hostKey: state.hostKey });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
