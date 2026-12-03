import * as React from 'react';
import { cn } from '@/lib/utils';

type Variant = 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline' | 'violet';

const variants: Record<Variant, string> = {
  default: 'bg-primary/10 text-primary ring-primary/25',
  secondary: 'bg-muted text-muted-foreground ring-border',
  success: 'bg-cyber-lime/10 text-cyber-lime ring-cyber-lime/25',
  warning: 'bg-cyber-amber/10 text-cyber-amber ring-cyber-amber/25',
  destructive: 'bg-cyber-red/10 text-cyber-red ring-cyber-red/25',
  violet: 'bg-cyber-violet/10 text-cyber-violet ring-cyber-violet/25',
  outline: 'bg-transparent text-foreground ring-border',
};

export function Badge({ className, variant = 'default', ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset', variants[variant], className)}
      {...props}
    />
  );
}
