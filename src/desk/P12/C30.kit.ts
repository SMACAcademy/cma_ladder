/** Shared by the written questions of activity based costing and responsibility reports (C30, C31, C49). */
import { rupeeCheck } from '../P08/C22.kit';
import type { Checkpoint } from '../types';

export { grab, statement, unitCheck, type Row } from '../P08/C22.kit';

export const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Draw again until the figures divide out; null when they never do. */
export function search<T>(tries: number, draw: () => T | null): T | null {
  for (let i = 0; i < tries; i += 1) {
    const x = draw();
    if (x !== null) return x;
  }
  return null;
}

/** A rupee figure that comes out exact: nothing is allowed for rounding on a small one, a rupee on a large one. */
export const exact = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint =>
  rupeeCheck(id, label, value, look, fromOwn, value < 200 ? 0 : 1);
