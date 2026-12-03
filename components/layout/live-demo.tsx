'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import { QrCode, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LogoMark } from '@/components/layout/logo';
import { useRoom } from '@/lib/room';
import { room } from '@/lib/store';
import { cn } from '@/lib/utils';

const SITES: { id: string; name: string; kind: string }[] = [
  { id: 'northbolt', name: 'NorthBolt Bank', kind: 'Online banking' },
  { id: 'tinyshop', name: 'TinyShop', kind: 'Online store' },
  { id: 'bloglite', name: 'BlogLite News', kind: 'News site' },
  { id: 'bookingmini', name: 'BookingMini Hotels', kind: 'Hotel booking' },
];

function Qr({ url, label }: { url: string; label: string }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let live = true;
    QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0e1116', light: '#ffffff' } })
      .then((s) => { if (live) setSvg(s); })
      .catch(() => { if (live) setSvg(''); });
    return () => { live = false; };
  }, [url]);
  return (
    <div role="img" aria-label={label} className="aspect-square w-full rounded-lg bg-white p-2 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
  );
}

function Dot({ status }: { status: string }) {
  return <span className={cn('h-2 w-2 rounded-full', status === 'live' ? 'bg-cyber-lime' : status === 'error' ? 'bg-cyber-red' : 'bg-cyber-amber')} />;
}

/**
 * Presenter screen for a live audience: one QR code per demo site. Each phone
 * that scans a code opens that site and follows the attacks started here.
 * Portalled to <body>, because the top bar's backdrop-blur would otherwise trap
 * a position:fixed child inside the 56 px bar.
 */
function Presenter({ onClose }: { onClose: () => void }) {
  const { code, isHost, status, viewers, store, error } = useRoom();
  const [origin, setOrigin] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const isLocal = /localhost|127\.0\.0\.1|\[::1\]/.test(origin);

  return (
    <div role="dialog" aria-modal="true" aria-label="Live demo" className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="mx-auto flex min-h-full max-w-7xl flex-col px-5 py-6 md:px-10 md:py-8">
        <header className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 font-semibold text-primary"><LogoMark /> <span className="text-foreground">SmartShield live demo</span></span>
          <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />Close<span className="hidden sm:inline"> (demo keeps running)</span>
          </button>
        </header>

        {!code || !isHost ? (
          <div className="mx-auto my-auto max-w-lg py-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Let the audience follow along</h2>
            <p className="mt-3 text-muted-foreground">You get one QR code for each demo website. Anyone who scans a code opens that site on their phone, and it reacts to the attacks you start from this console.</p>
            {code && !isHost && <p className="mt-4 text-sm text-muted-foreground">This browser is following live demo <span className="font-mono text-foreground">{code}</span> as a viewer. Starting your own ends that.</p>}
            <Button className="mt-6" onClick={() => void room.create()} disabled={status === 'connecting'}>
              {status === 'connecting' ? 'Starting…' : 'Start live demo'}
            </Button>
            {error && <p className="mt-4 text-sm text-cyber-red">{error}</p>}
          </div>
        ) : (
          <>
            <div className="mt-8 flex flex-col gap-4 md:mt-10 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">Scan a code with your phone camera</h2>
                <p className="mt-3 max-w-2xl text-base text-muted-foreground md:text-lg">Each code opens one demo website. Keep it open: when the attack starts, you will see what it does to your phone.</p>
              </div>
              <div className="shrink-0 md:text-right">
                <p className="font-mono text-5xl font-semibold tabular-nums md:text-6xl">{viewers ?? '–'}</p>
                <p className="mt-1 inline-flex items-center gap-2 text-sm text-muted-foreground"><Dot status={status} />{viewers === null ? 'Phone count unavailable' : viewers === 1 ? 'phone connected' : 'phones connected'}</p>
              </div>
            </div>

            {isLocal && <p className="mt-6 rounded-md border border-cyber-amber/40 bg-cyber-amber/10 px-4 py-3 text-sm text-cyber-amber">These codes point to localhost, which a phone cannot open. Present from the public site, or open this console through the laptop&apos;s Wi-Fi IP address (for example http://192.168.1.20:3100).</p>}
            {store === 'memory' && !isLocal && <p className="mt-6 rounded-md border border-cyber-amber/40 bg-cyber-amber/10 px-4 py-3 text-sm text-cyber-amber">This server keeps the live demo in memory only, so phones can lose the connection. Set up the Supabase tables before presenting.</p>}
            {error && <p className="mt-6 rounded-md border border-cyber-red/40 bg-cyber-red/10 px-4 py-3 text-sm text-cyber-red">{error}</p>}

            <ul className="mt-8 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {SITES.map((s) => {
                const url = `${origin}/sites/${s.id}?room=${code}`;
                return (
                  <li key={s.id} className="flex min-w-0 flex-col rounded-xl border border-border bg-card p-3 md:p-4">
                    <Qr url={url} label={`QR code for ${s.name}`} />
                    <p className="mt-3 truncate text-base font-semibold md:text-lg">{s.name}</p>
                    <p className="truncate text-xs text-muted-foreground md:text-sm">{s.kind}</p>
                  </li>
                );
              })}
            </ul>

            <footer className="mt-auto flex flex-col gap-3 border-t border-border pt-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>Demo code <span className="font-mono text-foreground">{code}</span>. Only this browser controls the demo; phones only follow it.</span>
              <Button variant="secondary" size="sm" onClick={() => { room.leave(); onClose(); }}>End live demo</Button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}

/** Top-bar button that opens the presenter screen. */
export function LiveDemoButton() {
  const { code, isHost, status, viewers } = useRoom();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn('inline-flex h-8 items-center gap-1.5 rounded-md border px-2 text-xs transition-colors hover:bg-muted', code ? 'border-primary/40 text-foreground' : 'border-border text-muted-foreground')}
        aria-label={code ? (isHost ? 'Live demo running, show QR codes' : `Following live demo ${code}`) : 'Live demo: show QR codes for the audience'}
      >
        <QrCode className="h-3.5 w-3.5" />
        {code ? (
          <>
            <Dot status={status} />
            <span>{isHost ? 'Live' : 'Following'}</span>
            {isHost && viewers !== null && <span className="tabular-nums text-muted-foreground">· {viewers}</span>}
          </>
        ) : (
          <span className="hidden sm:inline">Live demo</span>
        )}
      </button>
      {mounted && open && createPortal(<Presenter onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

/** Small corner tag on the demo sites while this device follows a live demo. */
export function LiveTag() {
  const { code, isHost, status } = useRoom();
  if (!code) return null;
  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-40 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-2.5 py-1 font-sans text-[11px] text-white shadow">
      <span className={cn('h-1.5 w-1.5 rounded-full', status === 'live' ? 'bg-emerald-400' : status === 'error' ? 'bg-red-400' : 'bg-amber-400')} />
      {isHost ? 'Presenting live demo' : status === 'error' ? 'Live demo disconnected' : 'Following the live demo'}
    </div>
  );
}
