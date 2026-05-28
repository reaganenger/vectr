'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useBuildStore } from '@/store/buildStore';
import { ComponentSelector } from '@/components/build/ComponentSelector';
import { ArrowVisualization } from '@/components/build/ArrowVisualization';
import { StatPanel } from '@/components/build/StatPanel';
import { ComponentSlot } from '@/components/build/ComponentSlot';
import type { ComponentCategory } from '@/lib/types';

const SLOT_ORDER: ComponentCategory[] = ['bow', 'shaft', 'insert', 'point', 'vane', 'nock'];

export default function BuildPage() {
  const { bow, shaft, insert, point, vanes, nock, stats, resetBuild } = useBuildStore();
  const [focusedCategory, setFocusedCategory] = useState<ComponentCategory>('bow');

  const completedSlots = [bow, shaft, insert, point, vanes[0], nock].filter(Boolean).length;
  const totalSlots = 6;

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">

      {/* ── Nav bar ─────────────────────────────────────────────────────── */}
      <header className="flex-shrink-0 h-12 border-b border-border flex items-center px-6 gap-4">
        <div className="flex items-center gap-2">
          <span className="font-data text-[10px] tracking-[0.3em] text-accent-green-bright uppercase">
            VECTR
          </span>
          <span className="text-border">|</span>
          <span className="font-data text-[10px] tracking-[0.15em] text-text-secondary uppercase">
            Build
          </span>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 ml-4">
          {SLOT_ORDER.map((cat, i) => {
            const filled = [bow, shaft, insert, point, vanes[0], nock][i] !== null;
            return (
              <motion.div
                key={cat}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  filled ? 'bg-accent-green-bright' : 'bg-bg-elevated border border-border'
                }`}
                animate={filled ? { scale: [1, 1.3, 1] } : {}}
                transition={{ duration: 0.3 }}
              />
            );
          })}
          <span className="font-data text-[8px] text-text-secondary ml-1">
            {completedSlots}/{totalSlots}
          </span>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Reset */}
        <button
          onClick={resetBuild}
          className="font-data text-[8px] tracking-widest text-text-secondary hover:text-text-primary uppercase transition-colors border border-border hover:border-border/80 px-2.5 py-1 rounded"
        >
          RESET
        </button>

        {/* Save (placeholder) */}
        <button
          disabled={completedSlots < totalSlots}
          className="font-data text-[8px] tracking-widest uppercase px-3 py-1 rounded border transition-all
            disabled:text-text-secondary disabled:border-border disabled:cursor-not-allowed
            enabled:text-accent-green-bright enabled:border-accent-green/60 enabled:hover:bg-accent-green/10 enabled:shadow-glow-green"
        >
          SAVE BUILD
        </button>
      </header>

      {/* ── Three-panel layout ───────────────────────────────────────────── */}
      <div className="flex-1 grid grid-cols-[30%_1fr_30%] min-h-0 overflow-hidden">

        {/* ── LEFT: Component Selector (30%) ── */}
        <aside className="border-r border-border flex flex-col overflow-hidden">
          <div className="flex-shrink-0 px-4 pt-4 pb-0">
            <h2 className="font-data text-[9px] tracking-[0.2em] text-titanium uppercase mb-3">
              Component Library
            </h2>
          </div>
          <div className="flex-1 overflow-hidden px-4 pb-4">
            <ComponentSelector />
          </div>
        </aside>

        {/* ── CENTER: Arrow + Build Summary (40%) ── */}
        <main className="flex flex-col overflow-y-auto">

          {/* Arrow visualization */}
          <section className="flex-shrink-0 px-6 pt-5 pb-4 border-b border-border">
            <ArrowVisualization />
          </section>

          {/* Build slots grid */}
          <section className="flex-1 px-6 pt-4 pb-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="font-data text-[9px] tracking-[0.2em] text-titanium uppercase">
                Configuration
              </span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SLOT_ORDER.map((cat, i) => {
                const component = [bow, shaft, insert, point, vanes[0], nock][i];
                return (
                  <ComponentSlot
                    key={cat}
                    category={cat}
                    component={component}
                    onFocus={setFocusedCategory}
                  />
                );
              })}
            </div>

            {/* Empty state message */}
            {completedSlots === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 text-center"
              >
                <p className="font-data text-[9px] tracking-widest text-text-secondary uppercase mb-1">
                  No build loaded
                </p>
                <p className="font-body text-xs text-text-secondary/60">
                  Select components from the library to begin your build.
                </p>
              </motion.div>
            )}

            {/* Complete state */}
            {completedSlots === totalSlots && stats && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 rounded border border-accent-green/30 bg-accent-green/5"
              >
                <p className="font-data text-[9px] tracking-widest text-accent-green-bright uppercase mb-1">
                  Build Complete
                </p>
                <p className="font-body text-xs text-text-secondary">
                  {stats.fps.toFixed(1)} fps · {stats.kinetic_energy_ftlbs.toFixed(1)} ft·lbs ·{' '}
                  {stats.total_weight_grains.toFixed(0)} gr · FOC {stats.foc_percent.toFixed(1)}%
                </p>
              </motion.div>
            )}

            {/* Shaft length control (visible when shaft is selected) */}
            {shaft && <ShaftLengthControl />}
          </section>
        </main>

        {/* ── RIGHT: Stat Panel (30%) ── */}
        <aside className="border-l border-border overflow-y-auto">
          <div className="p-4">
            <StatPanel />
          </div>
        </aside>
      </div>
    </div>
  );
}

// ─── Shaft length control ──────────────────────────────────────────────────────

function ShaftLengthControl() {
  const { shaftLength, setShaftLength } = useBuildStore();

  return (
    <div className="mt-4 p-3 card">
      <div className="flex items-center justify-between mb-2">
        <span className="font-data text-[9px] tracking-widest text-text-secondary uppercase">
          Cut Length
        </span>
        <span className="font-data text-sm text-text-data">{shaftLength}"</span>
      </div>
      <input
        type="range"
        min={24}
        max={32}
        step={0.5}
        value={shaftLength}
        onChange={e => setShaftLength(Number(e.target.value))}
        className="w-full h-1 accent-[#6B9E60] cursor-pointer"
        style={{
          background: `linear-gradient(to right, #6B9E60 ${((shaftLength - 24) / 8) * 100}%, #2A2A2A ${((shaftLength - 24) / 8) * 100}%)`,
        }}
      />
      <div className="flex justify-between mt-1">
        <span className="font-data text-[8px] text-text-secondary">24"</span>
        <span className="font-data text-[8px] text-text-secondary">32"</span>
      </div>
    </div>
  );
}
