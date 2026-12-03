'use client';

import { create } from 'zustand';
import type { AttackKind, Route, ShieldConfig, SiteId } from '@/lib/engine/types';

/**
 * Cross-device link ("room"). BroadcastChannel (lib/sync.ts) only reaches tabs of
 * the same browser; a room lets a laptop and a phone share one drill. Every
 * device still runs its own simulation. What is shared, through /api/room, is
 * the list of running attacks and the shield settings. Each device polls the
 * room and applies what changed.
 */
export interface RoomAttackView {
  siteId: SiteId;
  kind: AttackKind;
  route: Route;
  intensity: number;
  durationSec: number;
  remainingSec: number;
}

interface RoomResponse {
  ok: boolean;
  code: string;
  v: number;
  store: 'supabase' | 'memory';
  devices: number;
  config: Partial<ShieldConfig> | null;
  attacks: RoomAttackView[];
  error?: string;
}

export interface RoomHandlers {
  /** Start an attack locally with the given remaining duration (not re-broadcast). */
  launch: (a: RoomAttackView) => void;
  stop: (siteId: SiteId) => void;
  config: (patch: Partial<ShieldConfig>) => void;
  getLocal: () => { attacks: (Omit<RoomAttackView, 'remainingSec'> & { startedAt: number })[]; config: ShieldConfig };
}

type Status = 'off' | 'connecting' | 'live' | 'error';
interface RoomUi {
  code: string | null;
  status: Status;
  devices: number;
  store: 'supabase' | 'memory' | null;
  error: string | null;
}

export const useRoom = create<RoomUi>(() => ({ code: null, status: 'off', devices: 0, store: null, error: null }));

const KEY = 'smartshield-room';
const POLL_MS = 1500;
const CODE_RE = /^[A-HJKMNP-Z2-9]{6}$/;

const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = (v: string | null) => { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch { /* ignore */ } };

export function normaliseCode(raw: string) {
  const c = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return CODE_RE.test(c) ? c : null;
}

export function createRoomLink(h: RoomHandlers) {
  const clientId = Math.random().toString(36).slice(2, 12);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastV = 0;
  let roomSites = new Set<SiteId>();
  let lastConfig = '';
  let started = false;

  function apply(r: RoomResponse) {
    useRoom.setState({ status: 'live', devices: r.devices, store: r.store, error: null });
    if (r.v <= lastV) return;
    lastV = r.v;
    const local = h.getLocal();
    const running = new Set(local.attacks.map((a) => a.siteId));
    const next = new Set<SiteId>();
    for (const a of r.attacks) {
      next.add(a.siteId);
      if (!running.has(a.siteId) && a.remainingSec >= 2) h.launch(a);
    }
    for (const s of roomSites) if (!next.has(s) && running.has(s)) h.stop(s);
    roomSites = next;
    if (r.config) {
      const json = JSON.stringify(r.config);
      if (json !== lastConfig) {
        lastConfig = json;
        const cur = local.config;
        const differs = Object.entries(r.config).some(([k, v]) => JSON.stringify(v) !== JSON.stringify(k === 'weights' ? { ...cur.weights, ...(v as object) } : cur[k as keyof ShieldConfig]));
        if (differs) h.config(r.config);
      }
    }
  }

  function fail(code: string, error: string) {
    if (useRoom.getState().code !== code) return;
    useRoom.setState({ status: 'error', error });
  }

  async function poll() {
    const code = useRoom.getState().code;
    if (!code) return;
    try {
      const res = await fetch(`/api/room/${code}?client=${clientId}`, { cache: 'no-store' });
      const r = (await res.json()) as RoomResponse;
      if (useRoom.getState().code !== code) return;
      if (res.status === 404) fail(code, 'This link code has expired or does not exist on this server.');
      else if (!r.ok) fail(code, r.error || 'The room could not be read.');
      else apply(r);
    } catch {
      fail(code, 'Cannot reach the server. Retrying…');
    }
    schedule();
  }

  function schedule() {
    if (timer) clearTimeout(timer);
    timer = useRoom.getState().code ? setTimeout(poll, POLL_MS) : null;
  }

  function enter(code: string) {
    lastV = 0;
    roomSites = new Set();
    lastConfig = '';
    write(code);
    useRoom.setState({ code, status: 'connecting', error: null, devices: 0 });
    if (started) void poll();
  }

  async function send(body: Record<string, unknown>) {
    const code = useRoom.getState().code;
    if (!code) return;
    try {
      const res = await fetch(`/api/room/${code}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, clientId }) });
      const r = (await res.json()) as RoomResponse;
      if (r.ok && useRoom.getState().code === code) {
        // Our own change: record it as known so the next poll doesn't undo it.
        lastV = Math.max(lastV, r.v);
        roomSites = new Set(r.attacks.map((a) => a.siteId));
        if (r.config) lastConfig = JSON.stringify(r.config);
        useRoom.setState({ status: 'live', devices: r.devices, store: r.store, error: null });
      }
    } catch { /* the next poll reports connection problems */ }
  }

  return {
    /** Called once the simulation runs: picks up ?room= from the URL or the saved code. */
    start() {
      if (started || typeof window === 'undefined') return;
      started = true;
      const fromUrl = normaliseCode(new URLSearchParams(window.location.search).get('room') || '');
      const code = fromUrl || normaliseCode(read() || '');
      if (code) enter(code);
    },
    /** New room seeded with this device's attacks and settings. */
    async create() {
      useRoom.setState({ status: 'connecting', error: null });
      const local = h.getLocal();
      const now = Date.now();
      try {
        const res = await fetch('/api/room', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ clientId, config: local.config, attacks: local.attacks.map((a) => ({ ...a, remainingSec: a.durationSec - (now - a.startedAt) / 1000 })) }),
        });
        const r = (await res.json()) as RoomResponse;
        if (!r.ok) throw new Error(r.error || 'create_failed');
        enter(r.code);
        apply(r);
      } catch {
        useRoom.setState({ status: 'error', error: 'Could not create a link code. Check the connection and try again.' });
      }
    },
    join(raw: string) {
      const code = normaliseCode(raw);
      if (!code) { useRoom.setState({ status: 'error', error: 'A link code has 6 letters and digits.' }); return false; }
      enter(code);
      return true;
    },
    leave() {
      write(null);
      if (timer) clearTimeout(timer);
      timer = null;
      useRoom.setState({ code: null, status: 'off', devices: 0, store: null, error: null });
    },
    launch(a: { siteId: SiteId; kind: AttackKind; route: Route; intensity: number; durationSec: number }) {
      void send({ type: 'launch', attack: { ...a, remainingSec: a.durationSec } });
    },
    stop(siteId: SiteId) { void send({ type: 'stop', siteId }); },
    config(patch: Partial<ShieldConfig>) { void send({ type: 'config', patch }); },
  };
}
