'use client';

import { motion } from 'framer-motion';
import { useBuildStore } from '@/store/buildStore';

// ─── SVG Colors ───────────────────────────────────────────────────────────────
const COLORS = {
  shaft:  '#2E2E2E',
  shaftHighlight: '#3A3A3A',
  insert: '#4A4A52',
  point:  '#C8842A',
  vane:   '#4A6741',
  nock:   '#9A9A9F',
  bp:     '#E8E0C8',
  text:   '#8A8A85',
  dim:    '#3A3A3A',
};

// ─── Layout constants (SVG units) ─────────────────────────────────────────────
const VB_W  = 620;
const VB_H  = 140;
const CY    = 70;       // arrow centerline Y
const SHAFT_T = 10;     // shaft thickness (radius)

// Visual zones as fractions of total arrow width (580px usable)
const ARROW_X0 = 20;
const ARROW_X1 = 600;
const ARROW_W  = ARROW_X1 - ARROW_X0; // 580

// Zone fractions
const NOCK_W   = 18;
const VANE_W   = 90;
const POINT_W  = 42;
const INSERT_W = 18;

const NOCK_X0   = ARROW_X0;
const VANE_X0   = NOCK_X0 + NOCK_W;
const SHAFT_X0  = VANE_X0 + VANE_W;
const SHAFT_X1  = ARROW_X1 - POINT_W - INSERT_W;
const INSERT_X0 = SHAFT_X1;
const INSERT_X1 = INSERT_X0 + INSERT_W;
const POINT_X0  = INSERT_X1;
const POINT_X1  = ARROW_X1;

// Label positions
const LABEL_Y_ABOVE = CY - SHAFT_T - 10;
const LABEL_Y_BELOW = CY + SHAFT_T + 16;

// ─── Component ────────────────────────────────────────────────────────────────

export function ArrowVisualization() {
  const { bow, shaft, insert, point, vanes, nock, shaftLength, stats } = useBuildStore();

  const hasBow    = bow !== null;
  const hasShaft  = shaft !== null;
  const hasInsert = insert !== null;
  const hasPoint  = point !== null;
  const hasVane   = vanes[0] !== null;
  const hasNock   = nock !== null;

  const isComplete = hasBow && hasShaft && hasInsert && hasPoint && hasVane && hasNock;

  // Balance point as fraction of shaft length → SVG x position
  const bpFrac  = stats ? (stats.foc_percent / 100 + 0.5) : null;
  const bpSvgX  = bpFrac !== null
    ? SHAFT_X0 + bpFrac * (SHAFT_X1 - SHAFT_X0)
    : null;

  return (
    <div className="w-full">
      {/* Title row */}
      <div className="flex items-center gap-2 mb-3">
        <span className="font-data text-[9px] tracking-[0.2em] text-titanium uppercase">
          Arrow Profile
        </span>
        <div className="flex-1 h-px bg-border" />
        {hasShaft && (
          <span className="font-data text-[9px] text-text-secondary">
            {shaftLength}"
          </span>
        )}
      </div>

      {/* SVG Arrow */}
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="w-full"
          style={{ height: 140 }}
        >
          {/* ── Background groove ── */}
          <line
            x1={ARROW_X0} y1={CY}
            x2={ARROW_X1} y2={CY}
            stroke={COLORS.dim} strokeWidth={2}
          />

          {/* ── Shaft body ── */}
          <motion.rect
            x={SHAFT_X0} y={CY - SHAFT_T}
            width={SHAFT_X1 - SHAFT_X0} height={SHAFT_T * 2}
            rx={2}
            fill={hasShaft ? COLORS.shaft : COLORS.dim}
            stroke={hasShaft ? COLORS.shaftHighlight : 'none'}
            strokeWidth={0.5}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            style={{ transformOrigin: `${SHAFT_X0}px ${CY}px` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />

          {/* ── Insert ── */}
          <motion.rect
            x={INSERT_X0} y={CY - SHAFT_T}
            width={INSERT_W} height={SHAFT_T * 2}
            fill={hasInsert ? COLORS.insert : COLORS.dim}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          />

          {/* ── Point (broadhead / field tip) ── */}
          <motion.polygon
            points={`
              ${POINT_X0},${CY - SHAFT_T}
              ${POINT_X1},${CY}
              ${POINT_X0},${CY + SHAFT_T}
            `}
            fill={hasPoint ? COLORS.point : COLORS.dim}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.3 }}
          />

          {/* ── Vanes (3 × symmetric offset) ── */}
          {[0, 1, 2].map(i => {
            const offset = i === 0 ? 0 : i === 1 ? -SHAFT_T * 1.6 : SHAFT_T * 1.6;
            const tipOff = i === 0 ? 0 : i === 1 ? -SHAFT_T * 0.8 : SHAFT_T * 0.8;
            return (
              <motion.polygon
                key={i}
                points={`
                  ${VANE_X0},${CY + SHAFT_T + offset}
                  ${VANE_X0 + VANE_W * 0.15},${CY + SHAFT_T * 3 + offset}
                  ${VANE_X0 + VANE_W},${CY + tipOff}
                `}
                fill={hasVane ? COLORS.vane : COLORS.dim}
                opacity={hasVane ? (i === 0 ? 0.85 : 0.45) : 0.2}
                initial={{ opacity: 0 }}
                animate={{ opacity: hasVane ? (i === 0 ? 0.85 : 0.45) : 0.2 }}
                transition={{ delay: 0.2 + i * 0.05 }}
              />
            );
          })}

          {/* ── Nock ── */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            {/* nock throat */}
            <rect
              x={NOCK_X0} y={CY - 5}
              width={6} height={10}
              rx={1}
              fill={hasNock ? COLORS.nock : COLORS.dim}
            />
            {/* nock body */}
            <rect
              x={NOCK_X0 + 5} y={CY - SHAFT_T}
              width={NOCK_W - 5} height={SHAFT_T * 2}
              rx={2}
              fill={hasNock ? COLORS.nock : COLORS.dim}
              opacity={0.7}
            />
          </motion.g>

          {/* ── Balance point marker ── */}
          {bpSvgX !== null && (
            <motion.g
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: 1, scaleY: 1 }}
              style={{ transformOrigin: `${bpSvgX}px ${CY}px` }}
              transition={{ delay: 0.4, type: 'spring', stiffness: 120 }}
            >
              <line
                x1={bpSvgX} y1={CY - SHAFT_T - 6}
                x2={bpSvgX} y2={CY + SHAFT_T + 6}
                stroke={COLORS.bp}
                strokeWidth={1}
                strokeDasharray="3 2"
              />
              <text
                x={bpSvgX} y={CY - SHAFT_T - 10}
                textAnchor="middle"
                fill={COLORS.bp}
                fontSize={8}
                fontFamily="var(--font-orbitron), monospace"
                letterSpacing="1"
              >
                BP
              </text>
            </motion.g>
          )}

          {/* ── Zone labels ── */}
          <ZoneLabel x={NOCK_X0 + NOCK_W / 2}   y={LABEL_Y_BELOW} text="NOCK"   active={hasNock} />
          <ZoneLabel x={VANE_X0 + VANE_W / 2}   y={LABEL_Y_ABOVE} text="VANES"  active={hasVane} />
          <ZoneLabel x={(SHAFT_X0 + SHAFT_X1) / 2} y={LABEL_Y_BELOW} text="SHAFT"  active={hasShaft} />
          <ZoneLabel x={INSERT_X0 + INSERT_W / 2} y={LABEL_Y_ABOVE} text="INSERT" active={hasInsert} />
          <ZoneLabel x={POINT_X0 + POINT_W / 2}  y={LABEL_Y_BELOW} text="POINT"  active={hasPoint} />
        </svg>
      </div>

      {/* Empty state hint */}
      {!isComplete && (
        <p className="text-center text-[10px] text-text-secondary mt-1 font-body">
          {!hasShaft
            ? 'Select a shaft to begin your build'
            : 'Continue selecting components to complete the arrow'}
        </p>
      )}
    </div>
  );
}

// ─── Zone label helper ────────────────────────────────────────────────────────

function ZoneLabel({ x, y, text, active }: { x: number; y: number; text: string; active: boolean }) {
  return (
    <text
      x={x} y={y}
      textAnchor="middle"
      fill={active ? COLORS.text : COLORS.dim}
      fontSize={7.5}
      fontFamily="var(--font-orbitron), monospace"
      letterSpacing="1.2"
    >
      {text}
    </text>
  );
}
