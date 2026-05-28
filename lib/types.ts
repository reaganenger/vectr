// ─── Component Library ────────────────────────────────────────────────────────

export type ComponentCategory = 'bow' | 'shaft' | 'insert' | 'point' | 'vane' | 'nock';

export type SpineMatch = 'good' | 'stiff' | 'weak';

export interface BowSpecs {
  ibo_fps: number;
  draw_weight: number;
  draw_length: number;
  brace_height: number;
  axle_to_axle: number;
}

export interface ShaftSpecs {
  gpi: number;
  spine: number;
  outer_diameter: number;
  inner_diameter: number;
  length_options: number[];
}

export interface InsertSpecs {
  weight_grains: number;
  compatible_inner_diameter: number;
}

export interface PointSpecs {
  weight_grains: number;
  type: 'fixed' | 'mechanical' | 'field';
  blade_count?: number;
  cut_diameter?: number;
}

export interface VaneSpecs {
  weight_grains: number;
  height_inches: number;
  length_inches: number;
  profile: 'low' | 'mid' | 'high';
}

export interface NockSpecs {
  weight_grains: number;
  type: 'press-fit' | 'pin' | 'lighted';
  throat_size: number;
}

export type ComponentSpecs =
  | BowSpecs
  | ShaftSpecs
  | InsertSpecs
  | PointSpecs
  | VaneSpecs
  | NockSpecs;

export interface Component {
  id: string;
  category: ComponentCategory;
  brand: string;
  model: string;
  specs: ComponentSpecs;
  created_at: string;
}

// Narrowed helpers — use these when you know the category
export type BowComponent = Component & { category: 'bow'; specs: BowSpecs };
export type ShaftComponent = Component & { category: 'shaft'; specs: ShaftSpecs };
export type InsertComponent = Component & { category: 'insert'; specs: InsertSpecs };
export type PointComponent = Component & { category: 'point'; specs: PointSpecs };
export type VaneComponent = Component & { category: 'vane'; specs: VaneSpecs };
export type NockComponent = Component & { category: 'nock'; specs: NockSpecs };

// ─── Build ────────────────────────────────────────────────────────────────────

export interface CalculatedStats {
  total_weight_grains: number;
  foc_percent: number;
  fps: number;
  kinetic_energy_ftlbs: number;
  momentum: number;
  spine_match: SpineMatch;
}

export interface Build {
  id: string;
  user_id: string;
  name: string;
  bow_id: string | null;
  shaft_id: string | null;
  insert_id: string | null;
  point_id: string | null;
  vane_1_id: string | null;
  vane_2_id: string | null;
  vane_3_id: string | null;
  nock_id: string | null;
  shaft_length: number;
  calculated_stats: CalculatedStats | null;
  created_at: string;
  updated_at: string;
}

// ─── Active Build State (hydrated, not just IDs) ──────────────────────────────

export interface ActiveBuild {
  bow: BowComponent | null;
  shaft: ShaftComponent | null;
  insert: InsertComponent | null;
  point: PointComponent | null;
  vanes: [VaneComponent | null, VaneComponent | null, VaneComponent | null];
  nock: NockComponent | null;
  shaftLength: number;
  stats: CalculatedStats | null;
}
