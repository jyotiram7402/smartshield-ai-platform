import { getSupabase } from '@/lib/supabase';

/**
 * Server-side storage for device-link rooms. A room holds the attacks that are
 * running and the shield settings, so a phone and a laptop that join the same
 * code run the same drill. Uses the Supabase `rooms` table when it is set up,
 * and an in-process map otherwise (fine for `npm run dev`, but not shared
 * between Vercel's serverless instances).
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
  attacks: RoomAttack[];
  config: Record<string, unknown> | null;
  clients: Record<string, number>;
  updatedAt: number;
}

export type StoreKind = 'supabase' | 'memory';

const ROOM_TTL_MS = 12 * 60 * 60 * 1000;
const g = globalThis as unknown as { __smartshieldRooms?: Map<string, RoomState> };
const memory = g.__smartshieldRooms ?? (g.__smartshieldRooms = new Map<string, RoomState>());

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

/** Drops finished attacks and devices not seen for 15 s. */
export function prune(state: RoomState, now = Date.now()) {
  state.attacks = state.attacks.filter((a) => a.endsAt > now);
  for (const [id, seen] of Object.entries(state.clients)) if (now - seen > 15000) delete state.clients[id];
}

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function newCode() {
  let s = '';
  for (let i = 0; i < 6; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return s;
}
export const CODE_RE = /^[A-HJKMNP-Z2-9]{6}$/;
