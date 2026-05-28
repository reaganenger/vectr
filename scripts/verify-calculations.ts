/**
 * VECTR calculation verification harness.
 * Run: npm run verify
 */

import {
  analyzeBuild,
  calcTotalWeight,
  calcFOC,
  calcFPS,
  calcKineticEnergy,
  calcMomentum,
  calcSpineMatch,
  deriveBowEfficiency,
  estimateBalancePoint,
  type BallisticInputs,
} from '../lib/calculations.js';

// ─── Sample Build ─────────────────────────────────────────────────────────────
// Mathews Phase 4 (IBO 334 @ 70lb, 30" draw, 6.0" brace)
// Easton Axis 5mm 340, 28" shaft, 9.5 gpi
// HIT 75gr insert, Iron Will S100 100gr, Bohning Blazer ×3 (6gr ea), G Nock 10gr

const inputs: BallisticInputs = {
  shaftGpi:     9.5,
  shaftLength:  28,
  insertWeight: 75,
  pointWeight:  100,
  vaneWeight:   6,
  nockWeight:   10,
  iboFps:       334,
  drawWeight:   70,
  drawLength:   29,    // user's actual draw length (1" under IBO baseline)
  braceHeight:  6.0,
  arrowSpine:   340,
};

// ─── Pre-compute expected values ──────────────────────────────────────────────

// Total: 9.5×28 + 75 + 100 + 6×3 + 10 = 266 + 75 + 100 + 18 + 10 = 469
const expectedWeight = 9.5 * 28 + 75 + 100 + 6 * 3 + 10;

// Back-calculate efficiency from IBO:
//   E_theoretical = (π/4) × 70 × (30−6)/12 = 0.7854 × 70 × 2.0 = 109.95 ft·lbs
//   m_ibo (slug)  = 350 / (7000 × 32.174)  = 0.001554 slugs
//   KE_ibo        = 0.5 × 0.001554 × 334²  = 86.67 ft·lbs
//   η             = 86.67 / 109.95          ≈ 0.788

const etaExpected = deriveBowEfficiency(334, 70, 6.0);

// FPS at 469gr, 29" draw:
//   stroke = (29−6)/12 = 1.9167 ft
//   E_avail = (π/4) × 70 × 1.9167 × η ≈ 83.0 ft·lbs
//   m_slug  = 469 / 225,218 ≈ 0.002082
//   fps     = √(2 × 83.0 / 0.002082) ≈ 282 fps
const result = analyzeBuild(inputs);

// ─── Display ──────────────────────────────────────────────────────────────────

const line = '─'.repeat(50);
console.log(`\n╔${line}╗`);
console.log(`║${'  VECTR  ·  Build Analysis (Physics Model)'.padEnd(50)}║`);
console.log(`╠${line}╣`);

const rows: [string, string][] = [
  ['Bow', `Phase 4 — ${inputs.drawWeight}lb / IBO ${inputs.iboFps}`],
  ['Bow Efficiency (η)', `${(etaExpected * 100).toFixed(2)} %`],
  ['Draw Length', `${inputs.drawLength}" (IBO baseline: 30")`],
  ['Shaft', `Axis 340 @ ${inputs.shaftLength}" — ${inputs.shaftGpi} gpi`],
  ['Total Arrow Weight', `${result.totalWeight.toFixed(1)} gr`],
  ['Balance Point (est)', `${estimateBalancePoint(inputs).toFixed(2)}"`],
  ['FOC%', `${result.foc.toFixed(2)} %`],
  ['Velocity', `${result.fps.toFixed(1)} fps`],
  ['Kinetic Energy', `${result.kineticEnergy.toFixed(2)} ft·lbs`],
  ['Momentum', `${result.momentum.toFixed(4)} slug·ft/s`],
  ['Spine Match', result.spineMatch],
];

for (const [label, value] of rows) {
  const l = `  ${label}`;
  const v = value.padStart(48 - l.length);
  console.log(`║${l}${v}  ║`);
}

console.log(`╠${line}╣`);

// ─── Assertions ───────────────────────────────────────────────────────────────

type Assert = [label: string, pass: boolean, detail?: string];

const expectedFps = calcFPS(inputs.iboFps, inputs.drawWeight, inputs.drawLength, inputs.braceHeight, expectedWeight);

const assertions: Assert[] = [
  // --- Weight ---
  [
    'calcTotalWeight: gpi×length + parts',
    calcTotalWeight(inputs) === expectedWeight,
    `expected ${expectedWeight}, got ${calcTotalWeight(inputs)}`,
  ],
  // --- Efficiency ---
  [
    'Bow η in realistic compound range (0.72–0.90)',
    etaExpected >= 0.72 && etaExpected <= 0.90,
    `η = ${etaExpected.toFixed(4)}`,
  ],
  [
    'η at IBO conditions exactly reproduces ibo_fps',
    (() => {
      const iboCheck = calcFPS(inputs.iboFps, inputs.drawWeight, 30, inputs.braceHeight, inputs.drawWeight * 5);
      return Math.abs(iboCheck - inputs.iboFps) < 0.001;
    })(),
    `IBO self-check: ${calcFPS(inputs.iboFps, inputs.drawWeight, 30, inputs.braceHeight, inputs.drawWeight * 5).toFixed(3)} vs ${inputs.iboFps}`,
  ],
  // --- FPS plausibility ---
  [
    'FPS > 0',
    result.fps > 0,
    result.fps.toFixed(1),
  ],
  [
    'FPS realistic for heavy compound build (240–310 fps)',
    result.fps >= 240 && result.fps <= 310,
    `${result.fps.toFixed(1)} fps`,
  ],
  [
    'calcFPS output matches analyzeBuild fps',
    Math.abs(result.fps - expectedFps) < 0.001,
    `Δ = ${Math.abs(result.fps - expectedFps).toExponential(2)}`,
  ],
  [
    '1" shorter draw = lower FPS (draw length sensitivity)',
    calcFPS(inputs.iboFps, inputs.drawWeight, inputs.drawLength - 1, inputs.braceHeight, expectedWeight) < result.fps,
    'physics check',
  ],
  // --- FOC ---
  [
    'FOC > 0%',
    result.foc > 0,
    result.foc.toFixed(2),
  ],
  [
    'FOC in 10–20% hunting range',
    result.foc >= 10 && result.foc <= 20,
    `${result.foc.toFixed(2)}%`,
  ],
  // --- KE ---
  [
    'KE = (grains × fps²) / 450,240',
    Math.abs(result.kineticEnergy - (result.totalWeight * result.fps ** 2) / 450_240) < 0.0001,
    result.kineticEnergy.toFixed(4),
  ],
  [
    'KE adequate for large game (≥ 42 ft·lbs)',
    result.kineticEnergy >= 42,
    `${result.kineticEnergy.toFixed(2)} ft·lbs`,
  ],
  // --- Momentum ---
  [
    'Momentum = (grains × fps) / 225,400',
    Math.abs(result.momentum - (result.totalWeight * result.fps) / 225_400) < 1e-10,
    result.momentum.toFixed(6),
  ],
  [
    'Momentum meets Ashby threshold (≥ 0.040)',
    result.momentum >= 0.040,
    `${result.momentum.toFixed(4)} slug·ft/s`,
  ],
  // --- Spine ---
  [
    'Spine match: 340 @ 70lb = good',
    result.spineMatch === 'good',
    result.spineMatch,
  ],
  [
    'calcSpineMatch: 250 @ 70lb = stiff',
    calcSpineMatch(250, 70) === 'stiff',
    calcSpineMatch(250, 70),
  ],
  [
    'calcSpineMatch: 500 @ 70lb = weak',
    calcSpineMatch(500, 70) === 'weak',
    calcSpineMatch(500, 70),
  ],
  // --- Physics invariants ---
  [
    'Heavier arrow → lower FPS',
    calcFPS(inputs.iboFps, inputs.drawWeight, inputs.drawLength, inputs.braceHeight, result.totalWeight + 100) < result.fps,
    'physics check',
  ],
  [
    'Heavier arrow → higher momentum',
    (() => {
      const w2   = result.totalWeight + 100;
      const fps2 = calcFPS(inputs.iboFps, inputs.drawWeight, inputs.drawLength, inputs.braceHeight, w2);
      return calcMomentum(w2, fps2) > result.momentum;
    })(),
    'physics check',
  ],
  [
    'Balance point > shaftLength/2 (front-heavy)',
    estimateBalancePoint(inputs) > inputs.shaftLength / 2,
    `${estimateBalancePoint(inputs).toFixed(2)}" vs midpoint ${(inputs.shaftLength / 2).toFixed(1)}"`,
  ],
];

let passed = 0;
for (const [label, condition, detail] of assertions) {
  const icon   = condition ? '✓' : '✗';
  const status = condition ? 'PASS' : 'FAIL';
  const row    = `  ${icon} ${status}  ${label}`;
  console.log(`║${row.padEnd(50)}║`);
  if (!condition && detail) {
    const note = `       → ${detail}`;
    console.log(`║${note.padEnd(50)}║`);
  }
  if (condition) passed++;
}

const summary = `  ${passed}/${assertions.length} assertions passed`;
console.log(`╠${line}╣`);
console.log(`║${summary.padEnd(50)}║`);
console.log(`╚${line}╝\n`);

process.exit(passed === assertions.length ? 0 : 1);
