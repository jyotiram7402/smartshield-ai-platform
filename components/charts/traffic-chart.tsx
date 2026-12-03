'use client';

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useSim } from '@/lib/store';
import { fmt } from '@/lib/utils';
import { C, axisTick, tooltipLabel, tooltipStyle } from '@/lib/chart-theme';

const SERIES = [
  ['Allowed', C.allow],
  ['Challenged', C.challenge],
  ['Blocked', C.block],
  ['Rate-limited', C.limit],
] as const;

export function TrafficChart({ height = 240 }: { height?: number }) {
  const series = useSim((s) => s.timeseries);
  const data = series.map((p) => ({ t: fmt.time(p.ts), Allowed: p.allow, Challenged: p.challenge, Blocked: p.block, 'Rate-limited': p.rateLimited }));
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {SERIES.map(([n, c]) => <span key={n} className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: c }} />{n}</span>)}
      </div>
      <div style={{ height }}>
        {data.length < 2 ? (
          <div className="grid h-full place-items-center rounded-md border border-dashed border-border text-xs text-muted-foreground">Collecting the first seconds of traffic…</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={C.grid} vertical={false} />
              <XAxis dataKey="t" tick={axisTick} interval={Math.max(0, Math.floor(data.length / 6) - 1)} axisLine={false} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} allowDecimals={false} width={44} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabel} cursor={{ stroke: C.axis, strokeDasharray: '2 4' }} />
              {SERIES.map(([n, c]) => <Area key={n} type="monotone" dataKey={n} stackId="1" stroke={c} strokeWidth={1.5} fill={c} fillOpacity={0.14} isAnimationActive={false} />)}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
