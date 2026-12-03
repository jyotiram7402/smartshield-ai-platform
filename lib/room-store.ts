import { randomBytes } from 'crypto';
import { getSupabase } from '@/lib/supabase';

/**
 * Server-side storage for live-demo rooms. A room holds the attacks that are
 * running and the shield settings, so the presenter's laptop and every phone
 * that scanned a QR code run the same drill.
 *
 * Only the presenter writes the room (commands carry its host key), so there is
 * one writer and no lost updates. Phones only read it, and they report that they
 * are watching through a separate presence table.
 *
 * Uses the Supabase `rooms` and `room_viewers` tables when Supabase is set up,
 * and in-process maps otherwise (fine for `npm run dev`, but not shared between
 * Vercel's serverless instances).
 */
export interface RoomAttack {
  siteId: string;
  kind: string;
  route: string;
  intensity: number;
  durationSec: number;
  endsAt: number;
}

export interface RoomState {
  v: number;
  hostKey: string;
  attacks: RoomAttack[];
  config: Record<string, unknown> | null;
  updatedAt: number;
}

export type StoreKind = 'supabase' | 'memory';

const ROOM_TTL_MS = 12 * 60 * 60 * 1000;
export const VIEWER_WINDOW_MS = 25000;

const g = globalThis as unknown as { __ssRooms?: Map<string, RoomState>; __ssViewers?: Map<string, Map<string, number>> };
const memory = g.__ssRooms ?? (g.__ssRooms = new Map<string, RoomState>());
const viewers = g.__ssViewers ?? (g.__ssViewers = new Map<string, Map<string, number>>());

export function storeKind(): StoreKind {
  return getSupabase() ? 'supabase' : 'memory';
}

export async function loadRoom(code: string): Promise<RoomState | null> {
  const sb = getSupabase();
  let state: RoomState | null;
  if (sb) {
    const { data, error } = await sb.from('rooms').select('state').eq('code', code).maybeSingle();
    if (error) throw new Error(error.message);
    state = (data?.state as RoomState | undefined) ?? null;
  } else {
    state = memory.get(code) ?? null;
  }
  if (state && Date.now() - state.updatedAt > ROOM_TTL_MS) return null;
  return state;
}

export async function saveRoom(code: string, state: RoomState): Promise<void> {
  state.updatedAt = Date.now();
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from('rooms').upsert({ code, state, updated_at: new Date(state.updatedAt).toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  memory.set(code, state);
  if (memory.size > 500) {
    for (const [k, s] of memory) if (Date.now() - s.updatedAt > ROOM_TTL_MS) memory.delete(k);
  }
}

/** Marks one device as watching. Never throws: presence is optional. */
export async function touchViewer(code: string, clientId: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    try { await sb.from('room_viewers').upsert({ code, client_id: clientId, seen_at: new Date().toISOString() }); } catch { /* optional */ }
    return;
  }
  const m = viewers.get(code) ?? new Map<string, number>();
  m.set(clientId, Date.now());
  viewers.set(code, m);
}

/** Devices seen in the last 25 s, or null when the presence table is missing. */
export async function countViewers(code: string): Promise<number | null> {
  const sb = getSupabase();
  const since = Date.now() - VIEWER_WINDOW_MS;
  if (sb) {
    try {
      const { count, error } = await sb.from('room_viewers').select('client_id', { count: 'exact', head: true }).eq('code', code).gt('seen_at', new Date(since).toISOString());
      return error ? null : count ?? 0;
    } catch { return null; }
  }
  const m = viewers.get(code);
  if (!m) return 0;
  let n = 0;
  for (const [id, t] of m) { if (t > since) n++; else m.delete(id); }
  return n;
}

/** Drops finished attacks. */
export function prune(state: RoomState, now = Date.now()) {
  state.attacks = state.attacks.filter((a) => a.endsAt > now);
}

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function newCode() {
  const b = randomBytes(6);
  let s = '';
  for (let i = 0; i < 6; i++) s += ALPHABET[b[i] % ALPHABET.length];
  return s;
}
export const newHostKey = () => randomBytes(18).toString('base64url');
export const CODE_RE = /^[A-HJKMNP-Z2-9]{6}$/;
