'use client';

import { motion } from 'framer-motion';
import type { Component, ComponentCategory } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/componentData';

interface ComponentSlotProps {
  category: ComponentCategory;
  component: Component | null;
  /** Called when the slot is clicked (e.g., focus the selector on this category) */
  onFocus?: (cat: ComponentCategory) => void;
  className?: string;
}

const SLOT_ICONS: Record<ComponentCategory, string> = {
  bow:    '◎',
  shaft:  '━',
  insert: '▸',
  point:  '◈',
  vane:   '⟁',
  nock:   '◉',
};

export function ComponentSlot({ category, component, onFocus, className = '' }: ComponentSlotProps) {
  const isFilled = component !== null;

  return (
    <motion.button
      layout
      onClick={() => onFocus?.(category)}
      className={`
        relative flex flex-col items-start gap-1 px-3 py-2.5 rounded
        border text-left w-full
        transition-all duration-150 group
        ${isFilled
          ? 'bg-bg-card border-border hover:border-accent-green/30'
          : 'bg-bg-secondary border-dashed border-border/50 hover:border-accent-green/25'}
        ${className}
      `}
    >
      {/* Category label */}
      <div className="flex items-center gap-1.5 w-full">
        <span className={`font-data text-[9px] tracking-widest uppercase ${isFilled ? 'text-accent-green-bright' : 'text-text-secondary'}`}>
          {SLOT_ICONS[category]}
        </span>
        <span className="font-data text-[8px] tracking-[0.15em] text-text-secondary uppercase">
          {CATEGORY_LABELS[category]}
        </span>
        {!isFilled && (
          <span className="ml-auto font-body text-[9px] text-text-secondary/50 group-hover:text-text-secondary transition-colors">
            + ADD
          </span>
        )}
      </div>

      {/* Component name / empty state */}
      {isFilled ? (
        <div className="w-full min-w-0">
          <p className="font-body text-[10px] text-text-secondary leading-none truncate">{component!.brand}</p>
          <p className="font-heading text-sm font-medium text-text-primary leading-snug truncate">
            {component!.model}
          </p>
        </div>
      ) : (
        <p className="font-data text-[9px] text-text-secondary/40 italic">
          Not selected
        </p>
      )}

      {/* Filled indicator */}
      {isFilled && (
        <motion.div
          layoutId={`slot-dot-${category}`}
          className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-accent-green-bright"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        />
      )}
    </motion.button>
  );
}
