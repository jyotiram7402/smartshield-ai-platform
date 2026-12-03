import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** One KPI cell. Colour is used only when the value carries a verdict. */
export function StatCard({ label, value, sub, tone, className }: { icon?: LucideIcon; label: string; value: string; sub?: string; tone?: string; className?: string }) {
  return (
    <div className={cn('bg-card px-4 py-3.5', className)}>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {tone && <span className={cn('h-1.5 w-1.5 rounded-full bg-current', tone)} />}
        {label}
      </div>
      <div className="mt-1.5 font-mono text-[22px] font-medium leading-none tabular-nums text-foreground">{value}</div>
      {sub && <div className="mt-1.5 truncate text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

/** A row of KPIs sharing one frame, separated by hairlines rather than floating cards. */
export function StatGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('grid gap-px overflow-hidden rounded-xl border border-border bg-border', className)}>{children}</div>;
}
