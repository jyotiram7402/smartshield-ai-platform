'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Switch } from '@/components/ui/switch';
import { LogoMark } from '@/components/layout/logo';
import { LiveDemoButton } from '@/components/layout/live-demo';
import { useSim } from '@/lib/store';
import { cn, fmt } from '@/lib/utils';

const TITLES: Record<string, [string, string]> = {
  '/dashboard': ['Overview', 'Everything passing through the gateway, updated every second'],
  '/dashboard/traffic': ['Traffic & IPs', 'Every address the gateway has seen, with its risk history'],
  '/dashboard/engine': ['AI engine', 'Feature extraction, the four models and how a verdict is reached'],
  '/dashboard/how-it-works': ['How it works', 'How bots are identified and filtered so only real visitors reach the site'],
  '/dashboard/sites': ['Protected sites', 'Origin health and attack drills for each site behind the gateway'],
  '/dashboard/simulator': ['Attack simulator', 'Launch controlled attacks and watch the shield respond'],
  '/dashboard/logs': ['Request log', 'Every decision with its status, risk score and model breakdown'],
  '/dashboard/settings': ['Settings', 'Shield policy, thresholds and model weights'],
};

export function Topbar() {
  const pathname = usePathname();
  const [title, sub] = TITLES[pathname] || ['Dashboard', ''];
  const connected = useSim((s) => s.connected);
  const enabled = useSim((s) => s.config.enabled);
  const rps = useSim((s) => s.metrics.rps);
  const setConfig = useSim((s) => s.setConfig);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur-sm md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Link href="/" className="text-primary md:hidden" aria-label="SmartShield home"><LogoMark /></Link>
        <div className="min-w-0">
          <h1 className="truncate text-[15px] font-semibold">{title}</h1>
          {sub && <p className="hidden truncate text-xs text-muted-foreground lg:block">{sub}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-xs sm:gap-4">
        <span className="hidden items-center gap-2 text-muted-foreground sm:inline-flex">
          <span className={cn('h-1.5 w-1.5 rounded-full', connected ? 'bg-cyber-lime' : 'bg-muted-foreground')} />
          {connected ? 'Gateway connected' : 'Connecting…'}
          <span className="font-mono tabular-nums text-foreground">{fmt.int(rps)} req/s</span>
        </span>
        <LiveDemoButton />
        <span className="hidden h-5 w-px bg-border sm:block" />
        <label className="flex cursor-pointer items-center gap-2">
          <span className={cn('font-medium', enabled ? 'text-foreground' : 'text-cyber-red')}>{enabled ? 'Shield on' : 'Shield off'}</span>
          <Switch checked={enabled} onCheckedChange={(v) => setConfig({ enabled: v })} label="Toggle shield" />
        </label>
      </div>
    </header>
  );
}
