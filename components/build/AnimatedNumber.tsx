'use client';

import { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface AnimatedNumberProps {
  value: number | null;
  decimals?: number;
  className?: string;
  /** Shown when value is null (no build selected). */
  placeholder?: string;
}

/**
 * Displays a number that smoothly springs toward its target value whenever
 * it changes. Falls back to a placeholder string when value is null.
 */
export function AnimatedNumber({
  value,
  decimals = 1,
  className,
  placeholder = '—',
}: AnimatedNumberProps) {
  const raw = useMotionValue(value ?? 0);
  const smoothed = useSpring(raw, { stiffness: 90, damping: 22, restDelta: 0.001 });
  const formatted = useTransform(smoothed, v => v.toFixed(decimals));

  useEffect(() => {
    if (value !== null && value !== undefined) {
      raw.set(value);
    }
  }, [raw, value]);

  if (value === null || value === undefined) {
    return <span className={className}>{placeholder}</span>;
  }

  return <motion.span className={className}>{formatted}</motion.span>;
}
