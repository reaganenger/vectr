import { type ReactNode } from 'react';

export type BadgeVariant = 'verified' | 'good' | 'warn' | 'danger' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  verified: 'bg-accent-green/20 text-accent-green-bright border-accent-green/40',
  good:     'bg-accent-green/20 text-accent-green-bright border-accent-green/40',
  warn:     'bg-accent-amber/20 text-accent-amber border-accent-amber/40',
  danger:   'bg-red-900/30 text-red-400 border-red-800/50',
  neutral:  'bg-bg-elevated text-titanium border-border',
};

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center px-1.5 py-0.5
        font-data text-[9px] tracking-[0.12em] leading-none
        rounded border uppercase
        ${VARIANT_CLASSES[variant]} ${className}
      `}
    >
      {children}
    </span>
  );
}
