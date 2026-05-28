'use client';

import { useBuildStore } from '@/store/buildStore';
import { AnimatedNumber } from './AnimatedNumber';
import { StatBar, type BarVariant } from '@/components/ui/StatBar';
import { Badge } from '@/components/ui/Badge';
import type { SpineMatch } from '@/lib/types';

// ─── Threshold helpers ────────────────────────────────────────────────────────

function fpsVariant(fps: number): BarVariant {
  if (fps < 200) return 'danger';
  if (fps < 250) return 'warn';
  return 'good';
}

function fpsLabel(fps: number): string {
  if (fps >= 300) return 'HIGH';
  if (fps >= 250) return 'OPTIMAL';
  if (fps >= 200) return 'LOW';
  return 'CRITICAL';
}

function keVariant(ke: number): BarVariant {
  if (ke < 25) return 'danger';
  if (ke < 42) return 'warn';
  return 'good';
}

function keLabel(ke: number): string {
  if (ke >= 65) return 'DANGEROUS GAME';
  if (ke >= 42) return 'LARGE GAME';
  if (ke >= 25) return 'MEDIUM GAME';
  return 'INSUFFICIENT';
}

function momVariant(mom: number): BarVariant {
  if (mom < 0.040) return 'danger';
  if (mom < 0.055) return 'warn';
  return 'good';
}

function momLabel(mom: number): string {
  if (mom >= 0.060) return 'ASHBY ELITE';
  if (mom >= 0.055) return 'ASHBY PLUS';
  if (mom >= 0.040) return 'ASHBY OK';
  return 'BELOW THRESHOLD';
}

function focVariant(foc: number): BarVariant {
  if (foc < 7) return 'danger';
  if (foc < 10) return 'warn';
  return 'good';
}

function focLabel(foc: number): string {
  if (foc >= 20) return 'E-FOC';
  if (foc >= 10) return 'IDEAL';
  if (foc >= 7) return 'LOW';
  return 'CRITICAL';
}

function weightLabel(w: number): string {
  if (w >= 500) return 'HEAVY';
  if (w >= 400) return 'MED-HEAVY';
  if (w >= 350) return 'MEDIUM';
  return 'LIGHT';
}

function spineVariant(s: SpineMatch): BarVariant {
  if (s === 'good') return 'good';
  if (s === 'stiff') return 'warn';
  return 'danger';
}

// ─── Component ────────────────────────────────────────────────────────────────

export function StatPanel() {
  const stats = useBuildStore(s => s.stats);
  const isLive = stats !== null;

  return (
    <div className="flex flex-col gap-2.5 h-full">

      {/* Header */}
      <div className="flex items-center gap-2 pb-1">
        <span className="font-data text-[9px] tracking-[0.2em] text-titanium uppercase">
          Telemetry
        </span>
        <div className="flex-1 h-px bg-border" />
        <span
          className={`
            w-1.5 h-1.5 rounded-full transition-all duration-500
            ${isLive
              ? 'bg-accent-green-bright shadow-[0_0_6px_rgba(107,158,96,0.8)]'
              : 'bg-bg-elevated border border-border'}
          `}
        />
        <span className={`font-data text-[8px] tracking-widest ${isLive ? 'text-accent-green-bright' : 'text-text-secondary'}`}>
          {isLive ? 'LIVE' : 'IDLE'}
        </span>
      </div>

      {/* Velocity */}
      <StatCard
        label="VELOCITY"
        value={stats?.fps ?? null}
        unit="fps"
        decimals={1}
        fill={stats ? Math.min(100, (stats.fps / 380) * 100) : 0}
        variant={stats ? fpsVariant(stats.fps) : 'good'}
        badge={stats ? fpsLabel(stats.fps) : undefined}
      />

      {/* Kinetic Energy */}
      <StatCard
        label="KINETIC ENERGY"
        value={stats?.kinetic_energy_ftlbs ?? null}
        unit="ft·lbs"
        decimals={1}
        fill={stats ? Math.min(100, (stats.kinetic_energy_ftlbs / 75) * 100) : 0}
        variant={stats ? keVariant(stats.kinetic_energy_ftlbs) : 'good'}
        badge={stats ? keLabel(stats.kinetic_energy_ftlbs) : undefined}
      />

      {/* Momentum */}
      <StatCard
        label="MOMENTUM"
        value={stats?.momentum ?? null}
        unit="slug·ft/s"
        decimals={4}
        fill={stats ? Math.min(100, (stats.momentum / 0.080) * 100) : 0}
        variant={stats ? momVariant(stats.momentum) : 'good'}
        badge={stats ? momLabel(stats.momentum) : undefined}
      />

      {/* FOC */}
      <StatCard
        label="FRONT OF CENTER"
        value={stats?.foc_percent ?? null}
        unit="%"
        decimals={2}
        fill={stats ? Math.min(100, (stats.foc_percent / 25) * 100) : 0}
        variant={stats ? focVariant(stats.foc_percent) : 'good'}
        badge={stats ? focLabel(stats.foc_percent) : undefined}
      />

      {/* Arrow Weight */}
      <StatCard
        label="ARROW WEIGHT"
        value={stats?.total_weight_grains ?? null}
        unit="gr"
        decimals={0}
        fill={stats ? Math.min(100, ((stats.total_weight_grains - 250) / 450) * 100) : 0}
        variant="good"
        badge={stats ? weightLabel(stats.total_weight_grains) : undefined}
      />

      {/* Spine Match */}
      <div className="card p-3 flex-shrink-0">
        <div className="flex items-center justify-between mb-1">
          <span className="font-data text-[9px] tracking-[0.15em] text-text-secondary uppercase">
            Spine Match
          </span>
          {stats ? (
            <Badge variant={spineVariant(stats.spine_match)}>
              {stats.spine_match}
            </Badge>
          ) : (
            <span className="font-data text-lg text-text-secondary">—</span>
          )}
        </div>
        {stats?.spine_match === 'stiff' && (
          <p className="text-[10px] text-accent-amber leading-snug mt-1">
            Arrow is stiffer than optimal. Consider stepping up to a higher spine number.
          </p>
        )}
        {stats?.spine_match === 'weak' && (
          <p className="text-[10px] text-red-400 leading-snug mt-1">
            Arrow is underspined for this draw weight. Accuracy and safety at risk.
          </p>
        )}
        {stats?.spine_match === 'good' && (
          <p className="text-[10px] text-accent-green-bright/70 leading-snug mt-1">
            Spine is well-matched to your draw weight.
          </p>
        )}
        {!stats && (
          <p className="text-[10px] text-text-secondary leading-snug mt-1">
            Select a bow and shaft to see spine compatibility.
          </p>
        )}
      </div>

    </div>
  );
}

// ─── StatCard sub-component ───────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: number | null;
  unit: string;
  decimals: number;
  fill: number;
  variant: BarVariant;
  badge?: string;
}

function StatCard({ label, value, unit, decimals, fill, variant, badge }: StatCardProps) {
  const badgeVariant = variant;

  return (
    <div className="card p-3 flex-shrink-0">
      <div className="flex items-start justify-between mb-1.5">
        <span className="font-data text-[9px] tracking-[0.15em] text-text-secondary uppercase">
          {label}
        </span>
        {badge && (
          <Badge variant={badgeVariant}>{badge}</Badge>
        )}
      </div>

      <div className="flex items-baseline gap-1.5 mb-2">
        <AnimatedNumber
          value={value}
          decimals={decimals}
          className="stat-value text-2xl leading-none"
        />
        <span className="font-data text-[10px] text-text-secondary leading-none">{unit}</span>
      </div>

      <StatBar fill={fill} variant={variant} />
    </div>
  );
}
