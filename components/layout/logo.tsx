import { cn } from '@/lib/utils';

/** SmartShield wordmark: a split shield, drawn once and reused. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('h-6 w-6', className)}>
      <path d="M12 2.5 19.5 5.4v5.9c0 5-3.3 8.6-7.5 10.2-4.2-1.6-7.5-5.2-7.5-10.2V5.4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 2.8v18.4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 2.8 19.5 5.4v5.9c0 5-3.3 8.6-7.5 10.2z" fill="currentColor" opacity=".28" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-semibold tracking-tight', className)}>
      <LogoMark className="text-primary" />
      <span>SmartShield</span>
    </span>
  );
}
