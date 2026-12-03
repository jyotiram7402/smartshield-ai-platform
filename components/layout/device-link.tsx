'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Smartphone } from 'lucide-react';
import { Sheet } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useRoom } from '@/lib/room';
import { room } from '@/lib/store';
import { cn } from '@/lib/utils';

const SITES: [string, string][] = [['northbolt', 'NorthBolt Bank'], ['tinyshop', 'TinyShop'], ['bloglite', 'BlogLite'], ['bookingmini', 'BookingMini']];

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }).catch(() => {}); }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
      aria-label={label}
    >
      {done ? <Check className="h-3.5 w-3.5 text-cyber-lime" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? 'Copied' : 'Copy'}
    </button>
  );
}

/**
 * Top-bar button and panel that links this browser to a phone or a second laptop.
 * The panel is portalled to <body>: the top bar uses backdrop-blur, which would
 * otherwise trap a position:fixed child inside the 56 px bar.
 */
export function DeviceLink() {
  const { code, status, devices, store, error } = useRoom();
  const [open, setOpen] = useState(false);
  const [entry, setEntry] = useState('');
  const [origin, setOrigin] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const isLocal = /localhost|127\.0\.0\.1/.test(origin);
  const link = code ? `${origin}/dashboard/sites?room=${code}` : '';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn('inline-flex h-8 items-center gap-1.5 rounded-md border px-2 text-xs transition-colors hover:bg-muted', code ? 'border-primary/40 text-foreground' : 'border-border text-muted-foreground')}
        aria-label={code ? `Linked devices, code ${code}` : 'Link a device'}
      >
        <Smartphone className="h-3.5 w-3.5" />
        {code ? (
          <>
            <span className={cn('h-1.5 w-1.5 rounded-full', status === 'live' ? 'bg-cyber-lime' : status === 'error' ? 'bg-cyber-red' : 'bg-cyber-amber')} />
            <span className="font-mono">{code}</span>
            {status === 'live' && <span className="hidden tabular-nums text-muted-foreground sm:inline">· {devices}</span>}
          </>
        ) : (
          <span className="hidden sm:inline">Link device</span>
        )}
      </button>

      {origin && createPortal(<Sheet open={open} onClose={() => setOpen(false)} title="Link a device" description="Run one drill on several devices, for example the console on a laptop and a site on a phone">
        {code ? (
          <div className="space-y-6 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Link code</p>
              <div className="mt-1 flex items-center gap-3">
                <span className="font-mono text-3xl font-semibold tracking-[0.2em]">{code}</span>
                <CopyButton text={code} label="Copy link code" />
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={cn('h-1.5 w-1.5 rounded-full', status === 'live' ? 'bg-cyber-lime' : status === 'error' ? 'bg-cyber-red' : 'bg-cyber-amber')} />
                {status === 'live' ? `${devices} ${devices === 1 ? 'device' : 'devices'} linked` : status === 'error' ? 'Not connected' : 'Connecting…'}
              </p>
              {error && <p className="mt-2 rounded-md border border-cyber-red/40 bg-cyber-red/10 px-3 py-2 text-xs text-cyber-red">{error}</p>}
            </div>

            <div>
              <p className="font-medium">On the other device</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-muted-foreground">
                <li>Open this link, or open the console there, press <span className="text-foreground">Link device</span> and type the code.</li>
                <li>Start or stop an attack, or switch the shield, on either device. The other follows within about two seconds.</li>
              </ol>
              <div className="mt-3 flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-mono text-xs">{link}</span>
                <CopyButton text={link} label="Copy link" />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Or open a site directly:</p>
              <ul className="mt-1 grid grid-cols-2 gap-1 text-xs">
                {SITES.map(([id, name]) => (
                  <li key={id}><a className="text-primary underline-offset-2 hover:underline" href={`/sites/${id}?room=${code}`} target="_blank" rel="noreferrer">{name}</a></li>
                ))}
              </ul>
              {isLocal && <p className="mt-3 text-xs text-cyber-amber">This console runs on localhost. A phone cannot open localhost. Use this computer&apos;s Wi-Fi IP address instead, for example http://192.168.1.20:3100.</p>}
              {store === 'memory' && !isLocal && <p className="mt-3 text-xs text-cyber-amber">This server keeps link codes in memory only, so devices can lose each other. Set up the Supabase <span className="font-mono">rooms</span> table for a reliable link.</p>}
            </div>

            <Button variant="secondary" size="sm" onClick={() => room.leave()}>Unlink this device</Button>
          </div>
        ) : (
          <div className="space-y-6 text-sm">
            <div>
              <p className="font-medium">Start a link on this device</p>
              <p className="mt-1 text-xs text-muted-foreground">You get a 6-character code. Attacks that are running now come along.</p>
              <Button className="mt-3" size="sm" onClick={() => void room.create()} disabled={status === 'connecting'}>{status === 'connecting' ? 'Creating…' : 'Create link code'}</Button>
            </div>
            <div className="border-t border-border pt-5">
              <p className="font-medium">Join a code from another device</p>
              <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (room.join(entry)) setEntry(''); }}>
                <label className="sr-only" htmlFor="room-code">Link code</label>
                <input id="room-code" value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="K7Q2PX" maxLength={8} autoCapitalize="characters" autoComplete="off" spellCheck={false} className="h-9 w-36 rounded-md border border-border bg-card px-3 font-mono text-sm uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/60" />
                <Button size="sm" variant="secondary" type="submit">Join</Button>
              </form>
            </div>
            {error && <p className="rounded-md border border-cyber-red/40 bg-cyber-red/10 px-3 py-2 text-xs text-cyber-red">{error}</p>}
          </div>
        )}
      </Sheet>, document.body)}
    </>
  );
}

/** Small corner tag on the demo sites while the browser is linked. */
export function LinkedTag() {
  const { code, status } = useRoom();
  if (!code) return null;
  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-40 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-2.5 py-1 font-sans text-[11px] text-white shadow">
      <span className={cn('h-1.5 w-1.5 rounded-full', status === 'live' ? 'bg-emerald-400' : status === 'error' ? 'bg-red-400' : 'bg-amber-400')} />
      Linked <span className="font-mono">{code}</span>
    </div>
  );
}
