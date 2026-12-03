'use client';

import { CountryTag } from '@/components/dashboard/country-tag';
import { useMemo, useState } from 'react';
import { Download, Pause, Play, Search } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { ActionBadge, riskTone } from '@/components/dashboard/live-log';
import { ModelBreakdown } from '@/components/dashboard/model-breakdown';
import { useSim } from '@/lib/store';
import type { SiteId, TrafficEvent } from '@/lib/engine/types';
import { cn, fmt } from '@/lib/utils';

type Verdict = 'all' | 'allow' | 'challenge' | 'block' | 'limit';
const VERDICTS: [Verdict, string][] = [['all', 'All'], ['allow', 'Allowed'], ['challenge', 'Challenged'], ['block', 'Blocked'], ['limit', 'Rate-limited']];

function verdictOf(e: TrafficEvent): Verdict {
  if (e.decision.rateLimited) return 'limit';
  return e.decision.action;
}

export default function RequestLogPage() {
  const live = useSim((s) => s.events);
  const sites = useSim((s) => s.sites);
  const cfg = useSim((s) => s.config);
  const [snapshot, setSnapshot] = useState<TrafficEvent[] | null>(null);
  const [verdict, setVerdict] = useState<Verdict>('all');
  const [site, setSite] = useState<'all' | SiteId>('all');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<TrafficEvent | null>(null);

  const events = snapshot ?? live;
  const counts = useMemo(() => {
    const c: Record<Verdict, number> = { all: events.length, allow: 0, challenge: 0, block: 0, limit: 0 };
    for (const e of events) c[verdictOf(e)]++;
    return c;
  }, [events]);
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return events.filter((e) => (verdict === 'all' || verdictOf(e) === verdict) && (site === 'all' || e.siteId === site) && (!term || e.ip.includes(term) || e.path.toLowerCase().includes(term) || e.ua.toLowerCase().includes(term)));
  }, [events, verdict, site, q]);

  function exportJsonl() {
    const body = rows
      .map((e) => JSON.stringify({ ts: new Date(e.ts).toISOString(), ip: e.ip, site: e.siteId, method: e.method, path: e.path, status: e.status, score: e.decision.score, action: e.decision.action, rateLimited: e.decision.rateLimited }))
      .join('\n');
    const url = URL.createObjectURL(new Blob([body], { type: 'application/x-ndjson' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smartshield-requests-' + Date.now() + '.jsonl';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1" role="tablist" aria-label="Filter by verdict">
          {VERDICTS.map(([v, l]) => (
            <button key={v} type="button" role="tab" aria-selected={verdict === v} onClick={() => setVerdict(v)} className={cn('rounded-md px-2.5 py-1 text-xs transition-colors', verdict === v ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {l} <span className="ml-1 font-mono tabular-nums text-muted-foreground">{counts[v]}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="IP, path or user agent" className="h-8 w-56 rounded-md border border-border bg-card pl-8 pr-2 text-xs placeholder:text-muted-foreground/70" />
          </label>
          <select aria-label="Site" value={site} onChange={(e) => setSite(e.target.value as typeof site)} className="h-8 rounded-md border border-border bg-card px-2 text-xs">
            <option value="all">All sites</option>
            {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <Button size="sm" variant="secondary" onClick={() => setSnapshot(snapshot ? null : live.slice())}>
            {snapshot ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {snapshot ? 'Resume' : 'Pause'}
          </Button>
          <Button size="sm" variant="secondary" onClick={exportJsonl} disabled={!rows.length}><Download className="h-3.5 w-3.5" />Export JSONL</Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 text-xs text-muted-foreground">
          {snapshot ? (
            <span>Paused. Showing a snapshot of {snapshot.length} requests.</span>
          ) : (
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-cyber-lime" />Live, newest first</span>
          )}
          <span className="tabular-nums">Showing {rows.length} of the last {events.length} requests</span>
        </div>
        <div className="max-h-[calc(100vh-230px)] min-h-[320px] overflow-auto">
          <table className="w-full min-w-[900px] text-xs">
            <thead className="sticky top-0 z-10 bg-card text-muted-foreground">
              <tr className="border-b border-border">
                <th className="py-2 pl-4 text-left font-medium">Time</th>
                <th className="text-left font-medium">Verdict</th>
                <th className="text-left font-medium">Method</th>
                <th className="text-left font-medium">Path</th>
                <th className="text-left font-medium">Site</th>
                <th className="text-left font-medium">Client IP</th>
                <th className="text-left font-medium">User agent</th>
                <th className="text-right font-medium">Risk</th>
                <th className="py-2 pr-4 text-right font-medium">Latency</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} onClick={() => setSelected(e)} className="cursor-pointer border-b border-border/60 hover:bg-muted/40">
                  <td className="whitespace-nowrap py-1.5 pl-4 font-mono text-muted-foreground">{fmt.time(e.ts)}</td>
                  <td className="whitespace-nowrap pr-3"><ActionBadge e={e} /></td>
                  <td className="pr-3 font-mono text-muted-foreground">{e.method}</td>
                  <td className="max-w-[220px] truncate pr-3 font-mono">{e.path}</td>
                  <td className="whitespace-nowrap pr-3 text-muted-foreground">{e.siteId}</td>
                  <td className="whitespace-nowrap pr-3 font-mono"><CountryTag code={e.country.code} />{e.ip}</td>
                  <td className="max-w-[220px] truncate pr-3 text-muted-foreground" title={e.ua}>{e.ua}</td>
                  <td className={cn('text-right font-mono tabular-nums', riskTone(e.decision.score, cfg.challengeThreshold, cfg.blockThreshold))}>{e.decision.score.toFixed(3)}</td>
                  <td className="whitespace-nowrap py-1.5 pr-4 text-right font-mono tabular-nums text-muted-foreground">{fmt.ms(e.latencyMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-medium">{events.length ? 'No requests match these filters' : 'No requests yet'}</p>
              <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
                {events.length ? 'Clear the search, or pick another verdict or site.' : 'Requests appear here as soon as the gateway scores them. Start a drill from the Attack simulator to generate bot traffic.'}
              </p>
            </div>
          )}
        </div>
      </Card>

      <Sheet open={!!selected} onClose={() => setSelected(null)} title="Decision trace" description="How the gateway reached this verdict">
        {selected && <ModelBreakdown event={selected} />}
      </Sheet>
    </>
  );
}
