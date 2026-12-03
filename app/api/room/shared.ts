import type { RoomAttack, RoomState, StoreKind } from '@/lib/room-store';

const SITES = new Set(['northbolt', 'tinyshop', 'bloglite', 'bookingmini']);
const KINDS = new Set(['flood', 'credstuff', 'scraper', 'scanner', 'hoarder', 'mixed']);
const ROUTES = new Set(['direct', 'shield']);
const MODELS = ['rf', 'if', 'ae', 'lstm'];
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Validates an attack command; `remainingSec` (or `durationSec`) sets when it ends. */
export function cleanAttack(raw: unknown, now: number): RoomAttack | null {
  if (!raw || typeof raw !== 'object') return null;
  const a = raw as Record<string, unknown>;
  const siteId = String(a.siteId || ''), kind = String(a.kind || ''), route = String(a.route || '');
  if (!SITES.has(siteId) || !KINDS.has(kind) || !ROUTES.has(route)) return null;
  const durationSec = clamp(Math.round(isNum(a.durationSec) ? a.durationSec : 30), 5, 300);
  const remaining = clamp(isNum(a.remainingSec) ? a.remainingSec : durationSec, 0, 300);
  if (remaining < 2) return null;
  return { siteId, kind, route, intensity: clamp(Math.round(isNum(a.intensity) ? a.intensity : 50), 1, 100), durationSec, endsAt: now + remaining * 1000 };
}

/** Keeps only known shield-setting keys with sane values. */
export function cleanConfig(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object') return null;
  const c = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  if (typeof c.enabled === 'boolean') out.enabled = c.enabled;
  if (isNum(c.challengeThreshold)) out.challengeThreshold = clamp(c.challengeThreshold, 0, 1);
  if (isNum(c.blockThreshold)) out.blockThreshold = clamp(c.blockThreshold, 0, 1);
  if (isNum(c.perIpRpm)) out.perIpRpm = clamp(Math.round(c.perIpRpm), 1, 100000);
  if (c.weights && typeof c.weights === 'object') {
    const w: Record<string, number> = {};
    for (const m of MODELS) { const x = (c.weights as Record<string, unknown>)[m]; if (isNum(x)) w[m] = clamp(x, 0, 1); }
    if (Object.keys(w).length) out.weights = w;
  }
  return Object.keys(out).length ? out : null;
}

/**
 * What a client receives (never the host key). Remaining seconds come from the
 * server clock, so device clocks don't matter. `viewers` is null when unknown.
 */
export function roomView(code: string, s: RoomState, store: StoreKind, viewers: number | null, now = Date.now()) {
  return {
    ok: true,
    code,
    v: s.v,
    store,
    viewers,
    config: s.config,
    attacks: s.attacks.map((a) => ({ siteId: a.siteId, kind: a.kind, route: a.route, intensity: a.intensity, durationSec: a.durationSec, remainingSec: Math.max(0, (a.endsAt - now) / 1000) })),
  };
}
