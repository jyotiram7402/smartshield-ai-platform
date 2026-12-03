'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import type { SiteId } from '@/lib/engine/types';
import { ensureSimulation, useSim } from '@/lib/store';
import { LinkedTag } from '@/components/layout/device-link';
import { cn } from '@/lib/utils';

/**
 * Wraps each fictional demo site. It shows the 503 page when the simulated origin
 * is down, and a thin route banner when the page was opened from the dashboard.
 * Each site draws its own header and footer.
 */
function StatusGate({ siteId, brand, children }: { siteId: SiteId; brand: string; children: React.ReactNode }) {
  const params = useSearchParams();
  const via = params.get('via');
  const site = useSim((s) => s.sites.find((x) => x.id === siteId));
  useEffect(() => { ensureSimulation(); }, []);

  if (site?.status === 'down') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center font-sans">
        <p className="font-mono text-sm text-slate-500">HTTP 503</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">{brand} is temporarily unavailable</h1>
        <p className="mt-2 max-w-md text-slate-600">The server is receiving more traffic than it can handle. Please try again in a moment.</p>
        <p className="mt-4 rounded bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-600">origin overloaded · {site.rps} req/s against a capacity of {site.capacityRps} · Retry-After: 1</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-6 inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"><RefreshCw className="h-4 w-4" />Try again</button>
        <Link href="/dashboard/sites" className="mt-3 text-xs text-slate-500 underline underline-offset-2">Back to the SmartShield console</Link>
      </div>
    );
  }
  return (
    <>
      {via === 'shield' && (
        <div className="bg-emerald-700 px-4 py-1.5 text-center font-sans text-xs text-white">
          Served through the SmartShield gateway (<span className="font-mono">/proxy/{siteId}/</span>). This request was scored and allowed{site ? ` · origin ${site.status} · ${site.latencyMs} ms` : ''}.
        </div>
      )}
      {via === 'direct' && (
        <div className="bg-red-700 px-4 py-1.5 text-center font-sans text-xs text-white">
          Unprotected origin. You reached this site on its raw port and the gateway never saw the request{site ? ` · origin ${site.status} · load ${Math.round(site.load * 100)}%` : ''}.
        </div>
      )}
      {children}
    </>
  );
}

export function SiteShell({ siteId, brand, className, children }: { siteId: SiteId; brand: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('site-light min-h-screen bg-white text-slate-900', className)}>
      <Suspense fallback={null}>
        <StatusGate siteId={siteId} brand={brand}>{children}</StatusGate>
      </Suspense>
      <LinkedTag />
    </div>
  );
}

/** Bottom strip every demo site carries: fictional brand, photo credit, link back. */
export function DemoNotice({ brand, dark = false }: { brand: string; dark?: boolean }) {
  return (
    <div className={cn('border-t font-sans text-xs', dark ? 'border-white/10 text-white/60' : 'border-slate-200 text-slate-500')}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-4">
        <span>© {new Date().getFullYear()} {brand}. A fictional website for the SmartShield demo. Photos from <a href="https://unsplash.com" className="underline underline-offset-2" target="_blank" rel="noreferrer">Unsplash</a>.</span>
        <Link href="/dashboard/sites" className={cn('font-medium underline-offset-2 hover:underline', dark ? 'text-white' : 'text-slate-700')}>Protected by SmartShield</Link>
      </div>
    </div>
  );
}

export const input = 'w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200';
export const label = 'mb-1.5 block text-xs font-medium text-slate-700';
