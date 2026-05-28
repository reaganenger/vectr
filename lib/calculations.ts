import type { SpineMatch } from './types.js';

// ─── Input Types ──────────────────────────────────────────────────────────────

/**
 * Raw values extracted from Component.specs for each build slot.
 * Pure numbers — no DB types in this module.
 */
export interface ArrowWeightInputs {
  shaftGpi: number;      // grains per inch  (shaft.specs.gpi)
  shaftLength: number;   // cut length, in   (build.shaft_length)
  insertWeight: number;  // grains           (insert.specs.weight_grains)
  pointWeight: number;   // grains           (point.specs.weight_grains)
  vaneWeight: number;    // grains per vane  (vane.specs.weight_grains) — ×3 applied internally
  nockWeight: number;    // grains           (nock.specs.weight_grains)
}

export interface BallisticInputs extends ArrowWeightInputs {
  iboFps: number;        // (bow.specs.ibo_fps)
  drawWeight: number;    // lbs (bow.specs.draw_weight)
  drawLength: number;    // inches (bow.specs.draw_length)
  braceHeight: number;   // inches (bow.specs.brace_height)
  arrowSpine: number;    // AMO spine rating (shaft.specs.spine)
}

export interface BallisticResult {
  totalWeight: number;          // grains
  foc: number;                  // percent
  fps: number;                  // feet per second
  kineticEnergy: number;        // foot-pounds
  momentum: number;             // slug·ft/s
  spineMatch: SpineMatch;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const GRAINS_PER_LB  = 7000;
const GRAVITY        = 32.174;  // ft/s²
const KE_DIVISOR     = 450_240; // standard archery constant: grains·fps² → ft·lbs
const MOM_DIVISOR    = 225_400; // standard archery constant: grains·fps → slug·ft/s

// IBO test conditions (AMO/ATA standard)
const IBO_DRAW_LENGTH    = 30;  // inches
const IBO_GRAINS_PER_LB  = 5;  // 350 gr at 70 lb → 5 gr/lb

// ─── Individual Calculations ──────────────────────────────────────────────────

/**
 * Total arrow weight in grains.
 * shaft_gpi × shaft_length + insert + point + (vane × 3) + nock
 */
export function calcTotalWeight(inputs: ArrowWeightInputs): number {
  return (
    inputs.shaftGpi * inputs.shaftLength +
    inputs.insertWeight +
    inputs.pointWeight +
    inputs.vaneWeight * 3 +
    inputs.nockWeight
  );
}

/**
 * Estimates the balance point (inches from nock throat) using torque balance.
 * Treats shaft mass as uniform; point/insert act at the tip; vanes act at 12% from nock.
 * Used for FOC when a physical measurement isn't available (MVP mode).
 */
export function estimateBalancePoint(inputs: ArrowWeightInputs): number {
  const L = inputs.shaftLength;
  const shaftMass = inputs.shaftGpi * L;
  const totalMass = calcTotalWeight(inputs);

  const torque =
    shaftMass * (L / 2) +
    (inputs.pointWeight + inputs.insertWeight) * L +
    inputs.nockWeight * 0 +
    inputs.vaneWeight * 3 * (L * 0.12); // vanes ~12% from nock end

  return torque / totalMass;
}

/**
 * AMO Front of Center percentage.
 * FOC% = ((balance_point − shaft_length / 2) / shaft_length) × 100
 * Target: 10–15% hunting, 15–30% ELR/deep-penetration builds.
 */
export function calcFOC(shaftLength: number, balancePoint: number): number {
  return ((balancePoint - shaftLength / 2) / shaftLength) * 100;
}

/**
 * Back-calculates the bow's real-world energy-transfer efficiency (η) from its
 * published IBO rating.
 *
 * IBO tests at: bow's peak draw weight, 30" draw length, 5 gr/lb arrow weight.
 * All real losses (cam friction, string/cable mass, limb mass, dampers) are
 * already baked into ibo_fps — so η derived here implicitly captures all of them.
 *
 * η = KE_ibo / E_theoretical
 *   KE_ibo        = ½ × m_ibo × v_ibo²                   (measured)
 *   E_theoretical = (π/4) × F_peak × stroke_ibo           (half-sine force-draw curve)
 *   stroke_ibo    = (30 − brace_height) / 12              (power stroke in ft at IBO)
 *
 * Typical compound results: η ≈ 0.75–0.87. Recurves: η ≈ 0.68–0.78.
 */
export function deriveBowEfficiency(
  iboFps: number,
  drawWeight: number,
  braceHeight: number
): number {
  const iboArrowGrains = drawWeight * IBO_GRAINS_PER_LB;
  const strokeFt       = (IBO_DRAW_LENGTH - braceHeight) / 12;
  const eTheoretical   = (Math.PI / 4) * drawWeight * strokeFt;
  const massSlug       = iboArrowGrains / (GRAINS_PER_LB * GRAVITY);
  const keIbo          = 0.5 * massSlug * iboFps * iboFps;
  return keIbo / eTheoretical;
}

/**
 * Arrow velocity — physics-based energy-transfer model.
 *
 * 1. Derive bow efficiency η from IBO data (captures ALL real-world losses).
 * 2. Calculate available energy at actual draw length:
 *      E = (π/4) × draw_weight × power_stroke × η
 * 3. Solve for velocity:
 *      v = √(2E / m_arrow)
 *
 * More accurate than simplified Atkinson because it correctly scales with
 * draw length, brace height, and arrow weight via physics rather than heuristics.
 */
export function calcFPS(
  iboFps: number,
  drawWeight: number,
  drawLength: number,
  braceHeight: number,
  totalWeightGrains: number
): number {
  const efficiency  = deriveBowEfficiency(iboFps, drawWeight, braceHeight);
  const strokeFt    = (drawLength - braceHeight) / 12;
  const eAvailable  = (Math.PI / 4) * drawWeight * strokeFt * efficiency;
  const massSlug    = totalWeightGrains / (GRAINS_PER_LB * GRAVITY);
  return Math.sqrt((2 * eAvailable) / massSlug);
}

/**
 * Kinetic energy in foot-pounds.
 * KE = (grains × fps²) / 450,240
 */
export function calcKineticEnergy(totalWeightGrains: number, fps: number): number {
  return (totalWeightGrains * fps * fps) / KE_DIVISOR;
}

/**
 * Arrow momentum in slug·ft/s.
 * p = (grains × fps) / 225,400
 */
export function calcMomentum(totalWeightGrains: number, fps: number): number {
  return (totalWeightGrains * fps) / MOM_DIVISOR;
}

/**
 * AMO spine match rating.
 * Compares the arrow's spine rating against the bow's draw weight.
 * Returns 'good' | 'stiff' | 'weak'.
 *
 * Simplified AMO lookup bands (compound, fingers-off):
 *   draw ≤ 40 lb  →  spine ≥ 500
 *   draw 41–50    →  spine 400–500
 *   draw 51–60    →  spine 340–400
 *   draw 61–70    →  spine 300–340
 *   draw > 70     →  spine ≤ 300
 */
export function calcSpineMatch(arrowSpine: number, drawWeight: number): SpineMatch {
  let idealMin: number;
  let idealMax: number;

  if (drawWeight <= 40) {
    idealMin = 500; idealMax = Infinity;
  } else if (drawWeight <= 50) {
    idealMin = 400; idealMax = 500;
  } else if (drawWeight <= 60) {
    idealMin = 340; idealMax = 400;
  } else if (drawWeight <= 70) {
    idealMin = 300; idealMax = 340;
  } else {
    idealMin = 0;   idealMax = 300;
  }

  // In AMO notation, a LOWER spine number = STIFFER arrow
  if (arrowSpine < idealMin) return 'stiff';
  if (arrowSpine > idealMax) return 'weak';
  return 'good';
}

// ─── Composite Analyzer ───────────────────────────────────────────────────────

/**
 * Full ballistic analysis from raw component inputs.
 * Estimates balance point internally — pass a measured value to calcFOC directly
 * if you have a physical measurement.
 */
export function analyzeBuild(inputs: BallisticInputs): BallisticResult {
  const totalWeight  = calcTotalWeight(inputs);
  const balancePoint = estimateBalancePoint(inputs);
  const foc          = calcFOC(inputs.shaftLength, balancePoint);
  const fps          = calcFPS(inputs.iboFps, inputs.drawWeight, inputs.drawLength, inputs.braceHeight, totalWeight);
  const kineticEnergy = calcKineticEnergy(totalWeight, fps);
  const momentum      = calcMomentum(totalWeight, fps);
  const spineMatch    = calcSpineMatch(inputs.arrowSpine, inputs.drawWeight);
  return { totalWeight, foc, fps, kineticEnergy, momentum, spineMatch };
}
