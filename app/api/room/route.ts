import { NextResponse } from 'next/server';
import { loadRoom, newCode, saveRoom, storeKind, type RoomState } from '@/lib/room-store';
import { cleanAttack, cleanConfig, roomView } from '@/app/api/room/shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Create a device-link room, seeded with the creator's attacks and shield settings. */
export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty body is fine */ }
  const now = Date.now();
  const attacks = (Array.isArray(body.attacks) ? body.attacks : []).map((a) => cleanAttack(a, now)).filter((a) => a !== null);
  const clientId = typeof body.clientId === 'string' ? body.clientId.slice(0, 40) : '';
  const state: RoomState = { v: 1, attacks, config: cleanConfig(body.config), clients: clientId ? { [clientId]: now } : {}, updatedAt: now };
  try {
    let code = newCode();
    for (let i = 0; i < 5 && (await loadRoom(code)); i++) code = newCode();
    await saveRoom(code, state);
    return NextResponse.json(roomView(code, state, storeKind()));
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
