/** T07 shared pieces: firms that work in batches, and cases of runs with a round economic batch. */
import type { Rng } from '../rng';
import { bestRun, runPlan, type Run, type RunPlan } from '@/engine/operations/runs';
import { drawUntil, whole } from './T03.shared';

export { twoMarks } from '../C/C10.shared';
export { UNITS, column, dec, numbersIn, plus, signed } from './T02.shared';
export { distinct } from './T03.shared';
export { drawUntil, whole };

export interface Batcher { firm: string; goods: string }
const BATCHERS: Batcher[] = [
  { firm: 'Pavana Ceramics', goods: 'soup bowls' },
  { firm: 'Kundalika Plastics', goods: 'lunch boxes' },
  { firm: 'Shipra Brushware', goods: 'paint brushes' },
  { firm: 'Bhavani Metalwork', goods: 'door hinges' },
  { firm: 'Netravati Glass', goods: 'spice jars' },
  { firm: 'Kopili Bakers', goods: 'tins of rusks' },
  { firm: 'Teesta Soapworks', goods: 'cakes of soap' },
  { firm: 'Barak Electricals', goods: 'plug sockets' },
  { firm: 'Dhansiri Leather', goods: 'belts' },
  { firm: 'Subansiri Candles', goods: 'wax candles' },
];
export const pickBatcher = (rng: Rng): Batcher => rng.pick(BATCHERS);

export interface RunCase extends Run { make: number; size: number; demand: number; plan: RunPlan }
/** A run whose best size, highest stock, days and costs are all whole. */
export function runCase(rng: Rng): RunCase | null {
  return drawUntil(() => {
    const make = 20 * rng.int(5, 50);
    const use = (make * rng.pick([1, 2, 3, 4])) / rng.pick([5, 8, 10]);
    const days = rng.pick([250, 300]);
    const hold = rng.int(2, 24);
    const making = rng.int(3, 15);
    const size = make * making;
    if (!whole(use, size / use) || use / make > 0.8) return null;
    // Set-up cost at which this size is the best one.
    const setUp = (size * size * hold * (make - use)) / (2 * use * days * make);
    const r = { use, make, days, setUp, hold };
    const p = runPlan(r, size);
    const again = Math.round(bestRun(r) * 1e6) / 1e6;
    return whole(setUp / 10, p.runs * 2, p.highest, p.total) && setUp >= 200 && setUp <= 20_000 && again === size && p.free >= 3 && p.runs >= 2
      ? { ...r, size, demand: use * days, plan: { ...p, making, total: Math.round(p.total), highest: Math.round(p.highest), cycle: Math.round(p.cycle), free: Math.round(p.free) } } : null;
  });
}

/** Demand, set-up and holding cost with a round economic batch, for goods that come in all at once. */
export interface PlainCase { demand: number; setUp: number; hold: number; size: number; runs: number }
export function plainCase(rng: Rng): PlainCase | null {
  return drawUntil(() => {
    const size = 50 * rng.int(4, 48);
    const runs = rng.int(4, 24);
    const hold = rng.int(2, 30);
    const setUp = (size * hold) / (2 * runs);
    return whole(setUp / 5) && setUp >= 100 && setUp <= 9000 ? { demand: size * runs, setUp, hold, size, runs } : null;
  });
}
