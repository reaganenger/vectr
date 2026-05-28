'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBuildStore } from '@/store/buildStore';
import {
  getBows, getShafts, getInserts, getPoints, getVanes, getNocks,
  isVerified, getSpecSummary,
  CATEGORIES, CATEGORY_LABELS,
} from '@/lib/componentData';
import { Badge } from '@/components/ui/Badge';
import type {
  Component, ComponentCategory,
  BowComponent, ShaftComponent, InsertComponent,
  PointComponent, VaneComponent, NockComponent,
} from '@/lib/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getComponents(cat: ComponentCategory): Component[] {
  switch (cat) {
    case 'bow':    return getBows();
    case 'shaft':  return getShafts();
    case 'insert': return getInserts();
    case 'point':  return getPoints();
    case 'vane':   return getVanes();
    case 'nock':   return getNocks();
  }
}

type PartialBuild = {
  bow: { id: string } | null;
  shaft: { id: string } | null;
  insert: { id: string } | null;
  point: { id: string } | null;
  vanes: [{ id: string } | null, ...unknown[]];
  nock: { id: string } | null;
};

function getSelectedId(cat: ComponentCategory, s: PartialBuild): string | null {
  switch (cat) {
    case 'bow':    return s.bow?.id ?? null;
    case 'shaft':  return s.shaft?.id ?? null;
    case 'insert': return s.insert?.id ?? null;
    case 'point':  return s.point?.id ?? null;
    case 'vane':   return s.vanes[0]?.id ?? null;
    case 'nock':   return s.nock?.id ?? null;
  }
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ComponentSelector() {
  const [activeTab, setActiveTab] = useState<ComponentCategory>('bow');
  const [search, setSearch] = useState('');

  const store = useBuildStore();
  const setComponent = useBuildStore(s => s.setComponent);

  const components = getComponents(activeTab);
  const selectedId = getSelectedId(activeTab, store);

  const filtered = search
    ? components.filter(c =>
        `${c.brand} ${c.model}`.toLowerCase().includes(search.toLowerCase())
      )
    : components;

  function handleSelect(c: Component) {
    // Cast via the narrowed union — the JSON category field guarantees correctness at runtime
    type AnyComponent = BowComponent | ShaftComponent | InsertComponent | PointComponent | VaneComponent | NockComponent;
    const typed = c as AnyComponent;

    if (activeTab === 'vane') {
      // Set all 3 vane slots to the same vane — most builds use matched fletching
      setComponent('vane', typed, 0);
      setComponent('vane', typed, 1);
      setComponent('vane', typed, 2);
    } else {
      setComponent(activeTab, typed);
    }
  }

  return (
    <div className="flex flex-col h-full">

      {/* Category tab bar */}
      <div className="flex gap-0 border-b border-border mb-3 flex-shrink-0">
        {CATEGORIES.map(cat => {
          const isActive = cat === activeTab;
          const filled = getSelectedId(cat, store) !== null;
          return (
            <button
              key={cat}
              onClick={() => { setActiveTab(cat); setSearch(''); }}
              className={`
                relative px-2 py-2 font-data text-[8px] tracking-[0.15em] uppercase
                transition-colors duration-150 flex-1 text-center
                ${isActive
                  ? 'text-accent-green-bright'
                  : 'text-text-secondary hover:text-text-primary'}
              `}
            >
              {CATEGORY_LABELS[cat]}
              {filled && !isActive && (
                <span className="absolute top-1.5 right-1.5 w-1 h-1 rounded-full bg-accent-green-bright" />
              )}
              {isActive && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-green-bright"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative mb-3 flex-shrink-0">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={`Search ${CATEGORY_LABELS[activeTab].toLowerCase()}…`}
          className="
            w-full px-3 py-2 pr-8
            bg-bg-elevated border border-border rounded
            font-body text-xs text-text-primary placeholder:text-text-secondary
            focus:outline-none focus:border-accent-green/50
            transition-colors duration-150
          "
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary text-sm leading-none"
          >
            ×
          </button>
        )}
      </div>

      {/* Component list */}
      <div className="flex-1 overflow-y-auto min-h-0 space-y-1.5 pr-0.5">
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-text-secondary text-xs text-center py-8"
            >
              No components match "{search}"
            </motion.p>
          ) : (
            filtered.map(c => (
              <ComponentCard
                key={c.id}
                component={c}
                isSelected={c.id === selectedId}
                onSelect={handleSelect}
              />
            ))
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

// ─── Component card ───────────────────────────────────────────────────────────

interface ComponentCardProps {
  component: Component;
  isSelected: boolean;
  onSelect: (c: Component) => void;
}

function ComponentCard({ component: c, isSelected, onSelect }: ComponentCardProps) {
  const verified = isVerified(c);
  const summary = getSpecSummary(c);

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.15 }}
      onClick={() => onSelect(c)}
      className={`
        w-full text-left px-3 py-2.5 rounded
        border transition-all duration-150
        ${isSelected
          ? 'bg-accent-green/10 border-accent-green/50 shadow-glow-green'
          : 'bg-bg-card border-border hover:border-accent-green/25 hover:bg-bg-elevated'}
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="font-body text-[10px] text-text-secondary uppercase tracking-wide truncate">
              {c.brand}
            </span>
            {verified && (
              <Badge variant="verified">✓ VFD</Badge>
            )}
          </div>
          <p className={`font-heading text-sm font-medium truncate ${isSelected ? 'text-accent-green-bright' : 'text-text-primary'}`}>
            {c.model}
          </p>
          <p className="font-data text-[9px] text-text-secondary mt-0.5 truncate">
            {summary}
          </p>
        </div>

        {isSelected && (
          <div className="flex-shrink-0 w-4 h-4 rounded-full bg-accent-green/20 border border-accent-green/60 flex items-center justify-center mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-green-bright" />
          </div>
        )}
      </div>
    </motion.button>
  );
}
