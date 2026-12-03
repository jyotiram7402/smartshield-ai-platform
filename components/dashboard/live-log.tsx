'use client';

import { CountryTag } from '@/components/dashboard/country-tag';
import { Badge } from '@/components/ui/badge';
import { useSim } from '@/lib/store';
import { cn, fmt } from '@/lib/utils';
import type { TrafficEvent } from '@/lib/engine/types';

export function ActionBadge({ e }: { e: TrafficEvent }) {
  if (e.decision.rateLimited) return <Badge variant="violet">429 Rate-limited</Badge>;
  if (e.decision.action === 'block') return <Badge variant="destructive">403 Blocked</Badge>;
  if (e.decision.action === 'challenge') return <Badge variant="warning">202 Challenged</Badge>;
  return <Badge variant="success">200 Allowed</Badge>;
}

export function riskTone(score: number, challenge = 0.55, block = 0.85) {
  return score >= block ? 'text-cyber-red' : score >= challenge ? 'text-cyber-amber' : 'text-muted-foreground';
}

export function LiveLog({ limit = 14, onSelect }: { limit?: number; onSelect?: (e: TrafficEvent) => void }) {
  const events = useSim((s) => s.events);
  const cfg = useSim((s) => s.config);
  const rows = events.slice(0, limit);
  if (!rows.length) return <p className="py-8 text-center text-xs text-muted-foreground">No requests yet. Traffic appears here as soon as the gateway scores it.</p>;
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="w-full min-w-[560px] text-xs">
        <thead className="text-muted-foreground">
          <tr className="border-b border-border">
            <th className="py-2 pl-5 text-left font-medium">Time</th>
            <th className="text-left font-medium">Request</th>
            <th className="text-left font-medium">Client</th>
            <th className="text-right font-medium">Risk</th>
            <th className="py-2 pl-3 pr-5 text-right font-medium">Verdict</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} onClick={() => onSelect?.(e)} className="cursor-pointer border-b border-border/60 last:border-0 hover:bg-muted/40">
              <td className="whitespace-nowrap py-1.5 pl-5 font-mono text-muted-foreground">{fmt.time(e.ts)}</td>
              <td className="max-w-[260px] truncate pr-3"><span className="font-mono text-muted-foreground">{e.method}</span> <span className="font-mono">{e.path}</span> <span className="text-muted-foreground">· {e.siteId}</span></td>
              <td className="whitespace-nowrap pr-3 font-mono"><CountryTag code={e.country.code} />{e.ip}</td>
              <td className={cn('text-right font-mono tabular-nums', riskTone(e.decision.score, cfg.challengeThreshold, cfg.blockThreshold))}>{e.decision.score.toFixed(2)}</td>
              <td className="py-1.5 pl-3 pr-5 text-right"><ActionBadge e={e} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
