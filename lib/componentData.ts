/**
 * Typed loader for the local component seed data.
 * Imports directly from data/components.json — no network call needed.
 * Wire to Supabase in Phase 2 by swapping out the getBy* functions.
 */

import rawData from '@/data/components.json';
import type {
  Component,
  BowComponent,
  ShaftComponent,
  InsertComponent,
  PointComponent,
  VaneComponent,
  NockComponent,
  ComponentCategory,
} from '@/lib/types';

// Cast via unknown to absorb the extra `verified` field inside specs
// that lives in the JSON but isn't declared in the TS interfaces.
const all = (rawData as { components: unknown[] }).components as Component[];

function byCategory<T extends Component>(cat: ComponentCategory): T[] {
  return all.filter(c => c.category === cat) as T[];
}

export function getBows():    BowComponent[]    { return byCategory('bow'); }
export function getShafts():  ShaftComponent[]  { return byCategory('shaft'); }
export function getInserts(): InsertComponent[] { return byCategory('insert'); }
export function getPoints():  PointComponent[]  { return byCategory('point'); }
export function getVanes():   VaneComponent[]   { return byCategory('vane'); }
export function getNocks():   NockComponent[]   { return byCategory('nock'); }

export function getByCategory(cat: ComponentCategory): Component[] {
  return byCategory(cat);
}

/** True if the component's spec sheet was confirmed against a primary source. */
export function isVerified(c: Component): boolean {
  return Boolean((c.specs as unknown as Record<string, unknown>).verified);
}

export const CATEGORIES: ComponentCategory[] = [
  'bow', 'shaft', 'insert', 'point', 'vane', 'nock',
];

export const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  bow:    'BOW',
  shaft:  'SHAFT',
  insert: 'INSERT',
  point:  'POINT',
  vane:   'VANES',
  nock:   'NOCK',
};

/** Human-readable summary of the key specs for each component category. */
export function getSpecSummary(c: Component): string {
  const s = c.specs as unknown as Record<string, unknown>;
  switch (c.category) {
    case 'bow':
      return `${s.ibo_fps} IBO · ${s.brace_height}" brace · ${s.axle_to_axle}" ATA`;
    case 'shaft':
      return `${s.spine} spine · ${s.gpi} gpi · ${s.outer_diameter}" OD`;
    case 'insert':
      return `${s.weight_grains} gr insert`;
    case 'point':
      return `${s.weight_grains} gr · ${String(s.type)}${s.blade_count ? ` · ${s.blade_count}-blade` : ''}`;
    case 'vane':
      return `${s.weight_grains} gr · ${s.length_inches}" · ${String(s.profile)} profile`;
    case 'nock':
      return `${s.weight_grains} gr · ${String(s.type)}`;
    default:
      return '';
  }
}
