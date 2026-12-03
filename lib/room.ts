'use client';

import { create } from 'zustand';
import type { AttackKind, Route, ShieldConfig, SiteId } from '@/lib/engine/types';

/**
 * Live demo ("room"). BroadcastChannel (lib/sync.ts) only reaches tabs of the
 * same browser; a room lets the presenter's laptop drive every phone in the
 * audience. Every device still runs its own simulation. What is shared, through
 * /api/room, is the list of running attacks and the shield settings.
 *
 * - The presenter creates the room and keeps its host key; only the presenter's
 *   attacks and settings are sent to the room.
 * - Phones join by scanning a QR code (?room=CODE), poll the room and apply what
 *   changed, and send a presence ping so the big screen can count them.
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
  viewers: number | null;
  config: Partial<ShieldConfig> | null;
  attacks: RoomAttackView[];
  hostKey?: string;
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
  isHost: boolean;
  status: Status;
  viewers: number | null;
  store: 'supabase' | 'memory' | null;
  error: string | null;
}

export const useRoom = create<RoomUi>(() => ({ code: null, isHost: false, status: 'off', viewers: null, store: null, error: null }));

const KEY = 'smartshield-room';
const HOST_KEY = 'smartshield-room-host';
const POLL_MS = 1500;
const PRESENCE_MS = 10000;
const CODE_RE = /^[A-HJKMNP-Z2-9]{6}$/;

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* ignore */ } };

function readHost(): { code: string; hostKey: string } | null {
  try { const h = JSON.parse(read(HOST_KEY) || 'null'); return h && typeof h.code === 'string' && typeof h.hostKey === 'string' ? h : null; } catch { return null; }
}

export function normaliseCode(raw: string) {
  const c = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return CODE_RE.test(c) ? c : null;
}

export function createRoomLink(h: RoomHandlers) {
  const clientId = Math.random().toString(36).slice(2, 14);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let presence: ReturnType<typeof setInterval> | null = null;
  let hostKey: string | null = null;
  let lastV = 0;
  let roomSites = new Set<SiteId>();
  let lastConfig = '';
  let started = false;

  function apply(r: RoomResponse) {
    useRoom.setState({ status: 'live', viewers: r.viewers, store: r.store, error: null });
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
      const res = await fetch(`/api/room/${code}`);
      const r = (await res.json()) as RoomResponse;
      if (useRoom.getState().code !== code) return;
      if (res.status === 404) fail(code, 'This live demo has ended or the code is wrong.');
      else if (!r.ok) fail(code, r.error || 'The live demo could not be read.');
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

  function ping() {
    const code = useRoom.getState().code;
    if (!code || hostKey) return;
    fetch(`/api/room/${code}/presence`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ clientId }), keepalive: true }).catch(() => {});
  }

  function enter(code: string) {
    lastV = 0;
    roomSites = new Set();
    lastConfig = '';
    const host = readHost();
    hostKey = host && host.code === code ? host.hostKey : null;
    write(KEY, code);
    useRoom.setState({ code, isHost: !!hostKey, status: 'connecting', error: null, viewers: null });
    if (presence) clearInterval(presence);
    presence = null;
    if (!started) return;
    void poll();
    if (!hostKey) { ping(); presence = setInterval(ping, PRESENCE_MS); }
  }

  async function send(body: Record<string, unknown>) {
    const code = useRoom.getState().code;
    if (!code || !hostKey) return; // audience devices never change the shared demo
    try {
      const res = await fetch(`/api/room/${code}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, hostKey }) });
      const r = (await res.json()) as RoomResponse;
      if (r.ok && useRoom.getState().code === code) {
        // Our own change: record it as known so the next poll doesn't undo it.
        lastV = Math.max(lastV, r.v);
        roomSites = new Set(r.attacks.map((a) => a.siteId));
        if (r.config) lastConfig = JSON.stringify(r.config);
        useRoom.setState({ status: 'live', viewers: r.viewers, store: r.store, error: null });
      }
    } catch { /* the next poll reports connection problems */ }
  }

  return {
    /** Called once the simulation runs: picks up ?room= from the URL or the saved code. */
    start() {
      if (started || typeof window === 'undefined') return;
      started = true;
      const fromUrl = normaliseCode(new URLSearchParams(window.location.search).get('room') || '');
      const code = fromUrl || normaliseCode(read(KEY) || '');
      if (code) enter(code);
    },
    /** Presenter: new room seeded with this device's attacks and settings. */
    async create() {
      useRoom.setState({ status: 'connecting', error: null });
      const local = h.getLocal();
      const now = Date.now();
      try {
        const res = await fetch('/api/room', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ config: local.config, attacks: local.attacks.map((a) => ({ ...a, remainingSec: a.durationSec - (now - a.startedAt) / 1000 })) }),
        });
        const r = (await res.json()) as RoomResponse;
        if (!r.ok || !r.hostKey) throw new Error(r.error || 'create_failed');
        write(HOST_KEY, JSON.stringify({ code: r.code, hostKey: r.hostKey }));
        enter(r.code);
        apply(r);
      } catch {
        useRoom.setState({ status: 'error', error: 'Could not start the live demo. Check the connection and try again.' });
      }
    },
    /** Leave (audience) or end (presenter) the live demo on this device. */
    leave() {
      write(KEY, null);
      write(HOST_KEY, null);
      hostKey = null;
      if (timer) clearTimeout(timer);
      if (presence) clearInterval(presence);
      timer = presence = null;
      useRoom.setState({ code: null, isHost: false, status: 'off', viewers: null, store: null, error: null });
    },
    launch(a: { siteId: SiteId; kind: AttackKind; route: Route; intensity: number; durationSec: number }) {
      void send({ type: 'launch', attack: { ...a, remainingSec: a.durationSec } });
    },
    stop(siteId: SiteId) { void send({ type: 'stop', siteId }); },
    config(patch: Partial<ShieldConfig>) { void send({ type: 'config', patch }); },
  };
}
