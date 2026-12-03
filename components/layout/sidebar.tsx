'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Brain, Crosshair, Globe2, LayoutDashboard, ScrollText, Server, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSim } from '@/lib/store';
import { Wordmark } from '@/components/layout/logo';

const GROUPS = [
  { label: 'Monitor', items: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/traffic', label: 'Traffic & IPs', icon: Globe2 },
    { href: '/dashboard/logs', label: 'Request log', icon: ScrollText },
  ] },
  { label: 'Protect', items: [
    { href: '/dashboard/sites', label: 'Protected sites', icon: Server },
    { href: '/dashboard/simulator', label: 'Attack simulator', icon: Crosshair },
  ] },
  { label: 'Detection', items: [
    { href: '/dashboard/engine', label: 'AI engine', icon: Brain },
    { href: '/dashboard/how-it-works', label: 'How it works', icon: BookOpen },
  ] },
];
const SETTINGS = { href: '/dashboard/settings', label: 'Settings', icon: Settings };
export const NAV = [...GROUPS.flatMap((g) => g.items), SETTINGS];

function isActive(pathname: string, href: string) {
  return href === '/dashboard' ? pathname === href : pathname.startsWith(href);
}

function NavLink({ href, label, icon: Icon, badge }: { href: string; label: string; icon: typeof Settings; badge?: React.ReactNode }) {
  const active = isActive(usePathname(), href);
  return (
    <Link href={href} aria-current={active ? 'page' : undefined} className={cn('group flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors', active ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground')}>
      <Icon className={cn('h-4 w-4', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} strokeWidth={1.75} />
      {label}
      {badge}
    </Link>
  );
}

export function Sidebar() {
  const enabled = useSim((s) => s.config.enabled);
  const attacks = useSim((s) => s.attacks.length);
  const engine = useSim((s) => s.engine);
  const loaded = engine.models.filter((m) => m.loaded).length;

  return (
    <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-[hsl(216_22%_8.5%)] md:flex">
      <Link href="/" className="flex h-14 items-center border-b border-border px-4 text-[15px]"><Wordmark /></Link>
      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4" aria-label="Dashboard">
        {GROUPS.map((g) => (
          <div key={g.label}>
            <div className="mb-1 px-2.5 text-[11px] font-medium text-muted-foreground/70">{g.label}</div>
            <div className="space-y-0.5">
              {g.items.map((it) => (
                <NavLink key={it.href} {...it} badge={it.href === '/dashboard/simulator' && attacks > 0 ? <span className="ml-auto rounded bg-cyber-amber/15 px-1.5 text-[11px] font-medium tabular-nums text-cyber-amber">{attacks} running</span> : undefined} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-border px-2.5 py-3">
        <NavLink {...SETTINGS} />
        <dl className="mt-3 space-y-1.5 px-2.5 text-xs">
          <div className="flex justify-between"><dt className="text-muted-foreground">Shield</dt><dd className={cn('font-medium', enabled ? 'text-cyber-lime' : 'text-cyber-red')}>{enabled ? 'Enforcing' : 'Bypassed'}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Models loaded</dt><dd className="font-mono tabular-nums">{loaded} of 4</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Inference</dt><dd className="font-mono tabular-nums">{engine.avgInferenceMs} ms</dd></div>
        </dl>
        <p className="mt-3 px-2.5 font-mono text-[11px] text-muted-foreground/60">v1.4.2 · gateway :5000</p>
      </div>
    </aside>
  );
}

/** Phone and tablet: a scrollable tab strip under the top bar. */
export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="sticky top-14 z-20 flex gap-1 overflow-x-auto [scrollbar-width:none] border-b border-border bg-background px-3 py-2 md:hidden">
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className={cn('flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs', isActive(pathname, href) ? 'bg-muted text-foreground' : 'text-muted-foreground')}>
          <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />{label}
        </Link>
      ))}
    </nav>
  );
}
