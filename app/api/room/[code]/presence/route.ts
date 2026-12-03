import { NextResponse } from 'next/server';
import { CODE_RE, touchViewer } from '@/lib/room-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** A device says "I am watching" about every 10 s; feeds the viewer count on the big screen. */
export async function POST(req: Request, { params }: { params: { code: string } }) {
  const code = params.code.toUpperCase();
  if (!CODE_RE.test(code)) return NextResponse.json({ ok: false }, { status: 404 });
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* ignore */ }
  const clientId = typeof body.clientId === 'string' ? body.clientId.replace(/[^a-z0-9]/gi, '').slice(0, 24) : '';
  if (!clientId) return NextResponse.json({ ok: false }, { status: 400 });
  await touchViewer(code, clientId);
  return NextResponse.json({ ok: true });
}
