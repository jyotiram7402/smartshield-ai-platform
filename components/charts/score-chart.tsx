'use client';

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useSim } from '@/lib/store';
import { fmt } from '@/lib/utils';
import { C, axisTick, tooltipLabel, tooltipStyle } from '@/lib/chart-theme';

export function ScoreChart({ height = 220 }: { height?: number }) {
  const series = useSim((s) => s.timeseries);
  const cfg = useSim((s) => s.config);
  const data = series.map((p) => ({ t: fmt.time(p.ts), score: p.avgScore, rps: p.rps }));
  if (data.length < 2) return <div style={{ height }} className="grid place-items-center rounded-md border border-dashed border-border text-xs text-muted-foreground">Collecting the first seconds of traffic…</div>;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid stroke={C.grid} vertical={false} />
          <XAxis dataKey="t" tick={axisTick} interval={Math.max(0, Math.floor(data.length / 6) - 1)} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} tick={axisTick} axisLine={false} tickLine={false} width={44} />
          <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabel} formatter={(v: number) => v.toFixed(3)} />
          <ReferenceLine y={cfg.blockThreshold} stroke={C.block} strokeDasharray="3 3" strokeOpacity={0.7} label={{ value: `Block ≥ ${cfg.blockThreshold}`, fill: C.block, fontSize: 10, position: 'insideTopRight' }} />
          <ReferenceLine y={cfg.challengeThreshold} stroke={C.challenge} strokeDasharray="3 3" strokeOpacity={0.7} label={{ value: `Challenge ≥ ${cfg.challengeThreshold}`, fill: C.challenge, fontSize: 10, position: 'insideTopRight' }} />
          <Line type="monotone" dataKey="score" name="Mean risk" stroke={C.accent} strokeWidth={1.75} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
