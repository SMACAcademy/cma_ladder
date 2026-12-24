/** Shared by the written questions of K16 to K20: more patience with a seed, and checks whose slack fits the size of the figure. */
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';

/** Tries a build with narrow conditions more often before it gives the seed up. */
export const patient = (build: (rng: Rng) => DeskSheet | null, tries = 40) => (rng: Rng): DeskSheet | null => {
  for (let i = 0; i < tries; i++) {
    const sheet = build(rng);
    if (sheet) return sheet;
  }
  return null;
};

/** A rupee figure to be typed in. Small figures must be exact; larger ones may be out by a rupee, or by up to `loose` of their size. */
export const amount = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], loose = 0): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance: value <= 200 ? 0 : Math.max(1, Math.floor(value * loose)), look, ...(fromOwn ? { fromOwn } : {}),
});

/** Nearest whole rupee, halves away from zero, untroubled by floating point. */
export const near = (x: number): number => roundTo(x, 0);
