'use client';

import { motion } from 'framer-motion';

export type BarVariant = 'good' | 'warn' | 'danger';

interface StatBarProps {
  /** 0–100 fill percentage */
  fill: number;
  variant?: BarVariant;
  className?: string;
  animated?: boolean;
}

const FILL_CLASSES: Record<BarVariant, string> = {
  good:   'bg-accent-green-bright',
  warn:   'bg-accent-amber',
  danger: 'bg-red-500',
};

export function StatBar({ fill, variant = 'good', className = '', animated = true }: StatBarProps) {
  const pct = Math.min(100, Math.max(0, fill));

  return (
    <div className={`h-[3px] w-full bg-bg-elevated rounded-full overflow-hidden ${className}`}>
      {animated ? (
        <motion.div
          className={`h-full rounded-full ${FILL_CLASSES[variant]}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      ) : (
        <div
          className={`h-full rounded-full transition-all duration-500 ${FILL_CLASSES[variant]}`}
          style={{ width: `${pct}%` }}
        />
      )}
    </div>
  );
}
