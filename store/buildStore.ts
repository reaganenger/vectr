import { create } from 'zustand';
import {
  analyzeBuild,
  type BallisticInputs,
} from '@/lib/calculations';
import type {
  ActiveBuild,
  BowComponent,
  ShaftComponent,
  InsertComponent,
  PointComponent,
  VaneComponent,
  NockComponent,
  CalculatedStats,
  ComponentCategory,
} from '@/lib/types';

type VaneSlot = 0 | 1 | 2;

interface BuildState extends ActiveBuild {
  setComponent: (category: ComponentCategory, component: BowComponent | ShaftComponent | InsertComponent | PointComponent | VaneComponent | NockComponent, slot?: VaneSlot) => void;
  setShaftLength: (length: number) => void;
  recalculate: () => void;
  resetBuild: () => void;
}

const DEFAULT_SHAFT_LENGTH = 28;

function deriveStats(state: ActiveBuild): CalculatedStats | null {
  const { bow, shaft, insert, point, vanes, nock, shaftLength } = state;
  if (!bow || !shaft || !insert || !point || !vanes[0] || !nock) return null;

  const inputs: BallisticInputs = {
    shaftGpi:      shaft.specs.gpi,
    shaftLength,
    insertWeight:  insert.specs.weight_grains,
    pointWeight:   point.specs.weight_grains,
    vaneWeight:    vanes[0].specs.weight_grains,
    nockWeight:    nock.specs.weight_grains,
    iboFps:        bow.specs.ibo_fps,
    drawWeight:    bow.specs.draw_weight,
    drawLength:    bow.specs.draw_length,
    braceHeight:   bow.specs.brace_height,
    arrowSpine:    shaft.specs.spine,
  };

  const result = analyzeBuild(inputs);
  return {
    total_weight_grains:  result.totalWeight,
    foc_percent:          result.foc,
    fps:                  result.fps,
    kinetic_energy_ftlbs: result.kineticEnergy,
    momentum:             result.momentum,
    spine_match:          result.spineMatch,
  };
}

export const useBuildStore = create<BuildState>((set, get) => ({
  bow:         null,
  shaft:       null,
  insert:      null,
  point:       null,
  vanes:       [null, null, null],
  nock:        null,
  shaftLength: DEFAULT_SHAFT_LENGTH,
  stats:       null,

  setComponent(category, component, slot = 0) {
    set((state) => {
      const next = { ...state };
      switch (category) {
        case 'bow':    next.bow    = component as BowComponent;    break;
        case 'shaft':  next.shaft  = component as ShaftComponent;  break;
        case 'insert': next.insert = component as InsertComponent; break;
        case 'point':  next.point  = component as PointComponent;  break;
        case 'vane': {
          const vanes = [...state.vanes] as ActiveBuild['vanes'];
          vanes[slot] = component as VaneComponent;
          next.vanes = vanes;
          break;
        }
        case 'nock': next.nock = component as NockComponent; break;
      }
      next.stats = deriveStats(next);
      return next;
    });
  },

  setShaftLength(length) {
    set((state) => {
      const next = { ...state, shaftLength: length };
      next.stats = deriveStats(next);
      return next;
    });
  },

  recalculate() {
    set((state) => ({ ...state, stats: deriveStats(state) }));
  },

  resetBuild() {
    set({
      bow: null, shaft: null, insert: null,
      point: null, vanes: [null, null, null], nock: null,
      shaftLength: DEFAULT_SHAFT_LENGTH, stats: null,
    });
  },
}));
