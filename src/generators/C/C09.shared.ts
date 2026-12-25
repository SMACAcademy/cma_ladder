/** C09 shared pieces: workers, trades, formats, and pairs of hours that give whole rupees under the premium plans. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import { count, type OptionFormat } from './costing.shared';

export const RATE: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2)}`, roundingNote: 'Rates in the options are rounded to two decimal places.' };
export const HOURS: OptionFormat = { dp: 0, text: (n) => `${count(n)} hours`, roundingNote: 'Figures in the options are rounded to the nearest whole hour.' };

const WORKERS = ['Anil', 'Bhavna', 'Charu', 'Deepak', 'Esha', 'Farida', 'Girish', 'Harpreet', 'Irfan', 'Jaya', 'Kiran', 'Latha', 'Manoj', 'Neelam', 'Omkar', 'Padma'] as const;
export const pickWorker = (rng: Rng): string => rng.pick(WORKERS);
/** Two or more different workers. */
export const pickWorkers = (rng: Rng, k: number): string[] => rng.shuffle([...WORKERS]).slice(0, k);

const JOBS = ['a gearbox', 'a pump housing', 'a set of moulds', 'a boiler door', 'a loom frame', 'a control panel', 'a steel gate', 'a lathe bed'] as const;
export const pickJob = (rng: Rng): string => rng.pick(JOBS);
const PIECES = ['brackets', 'hinges', 'gear covers', 'bush rings', 'shirt collars', 'bag straps', 'switch plates', 'pump seals'] as const;
export const pickPiece = (rng: Rng): string => rng.pick(PIECES);

export interface PlanCase {
  allowed: number;
  taken: number;
  rate: number;
}
/** Hours and rates at which Halsey and Rowan both pay whole rupees. Half the time saved is left out: the plans agree there. */
const CASES: PlanCase[] = [];
for (let allowed = 20; allowed <= 80; allowed += 4)
  for (let taken = Math.ceil(allowed * 0.35); taken < allowed * 0.92; taken++)
    for (let rate = 60; rate <= 150; rate += 10)
      if ((taken * (allowed - taken) * rate) % allowed === 0 && 2 * taken !== allowed) CASES.push({ allowed, taken, rate });
export const planCase = (rng: Rng, fits: (c: PlanCase) => boolean = () => true): PlanCase | null => {
  const c = rng.pick(CASES);
  return fits(c) ? c : null;
};
