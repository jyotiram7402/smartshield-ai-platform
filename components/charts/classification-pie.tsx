'use client';

import { useSim } from '@/lib/store';
import { C } from '@/lib/chart-theme';

/** Class mix as one stacked bar with exact counts: easier to read than a donut. */
export function ClassificationPie() {
  const m = useSim((s) => s.metrics);
  const rows = [
    { name: 'Human', value: m.human, color: C.allow },
    { name: 'Suspicious', value: m.suspicious, color: C.challenge },
    { name: 'Bot', value: m.bot, color: C.block },
  ];
  const total = m.human + m.suspicious + m.bot;
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-3xl font-semibold tabular-nums">{total.toLocaleString('en-IN')}</span>
        <span className="text-xs text-muted-foreground">requests classified, last 60 s</span>
      </div>
      <div className="mt-4 flex h-2.5 overflow-hidden rounded-sm bg-muted">
        {total > 0 && rows.map((r) => <div key={r.name} style={{ width: `${(100 * r.value) / total}%`, background: r.color }} className="transition-[width] duration-500" />)}
      </div>
      <dl className="mt-4 divide-y divide-border text-sm">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center justify-between py-2">
            <dt className="flex items-center gap-2 text-muted-foreground"><span className="h-2 w-2 rounded-sm" style={{ background: r.color }} />{r.name}</dt>
            <dd className="font-mono tabular-nums"><span className="text-foreground">{r.value.toLocaleString('en-IN')}</span><span className="ml-3 inline-block w-10 text-right text-muted-foreground">{total ? Math.round((100 * r.value) / total) : 0}%</span></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
