/** A57 and A58 shared pieces: buyers, sellers, goods bought on hire purchase, and plans of payment whose figures come out exactly. */
import { cashPriceOf, hireSchedule, instalmentsFor, type HireLine } from '@/engine/accounting/hirePurchase';
import type { Rng } from '../rng';

export { twoMarks } from '../C/C22.shared';
export { pct, whole } from './A55.shared';

/** Names that say nothing of the goods. */
const BUYERS = ['Anika Services', 'Chirag Industries', 'Devika Traders', 'Gauri Works', 'Hemant Services', 'Jyotsna Traders', 'Kunal Industries', 'Lavanya Works'] as const;
const SELLERS = ['Bharati Equipment', 'Eastern Machines', 'Himalaya Equipment', 'Meghna Machines', 'Sagar Equipment', 'Western Machines'] as const;
const GOODS = ['a lathe', 'a generator', 'a printing press', 'a packing machine', 'a crane', 'a forklift', 'an air compressor'] as const;
export const pickBuyer = (rng: Rng): string => rng.pick(BUYERS);
export const pickSeller = (rng: Rng): string => rng.pick(SELLERS);
export const pickGoods = (rng: Rng): string => rng.pick(GOODS);
/** 'a lathe' becomes 'the lathe'. */
export const the = (goods: string): string => goods.replace(/^an? /, 'the ');

export const RATES = [8, 10, 12, 15] as const;

export interface Plan {
  cash: number;
  down: number;
  rate: number;
  parts: number[];
  pay: number[];
  lines: HireLine[];
  /** Total interest. */
  interest: number;
}

/** A plan with unequal instalments: every part of the cash price is a round sum, so interest is exact. */
export function pickPlan(rng: Rng, n: number, rates: readonly number[] = RATES): Plan {
  const rate = rng.pick(rates);
  const parts = Array.from({ length: n }, () => rng.step(40_000, 1_20_000, 5000));
  const owed = parts.reduce((a, b) => a + b, 0);
  const down = 10_000 * Math.round((owed * (0.15 + 0.25 * rng.next())) / 10_000);
  const pay = instalmentsFor(parts, rate);
  const lines = hireSchedule(owed, rate, pay);
  return { cash: owed + down, down, rate, parts, pay, lines, interest: lines.reduce((s, l) => s + l.interest, 0) };
}

/** Rate, number of instalments, cash price owed and equal instalment, in the smallest whole numbers. */
const EQUAL = [
  [10, 2, 210, 121], [20, 2, 55, 36], [25, 2, 36, 25], [8, 2, 1300, 729], [15, 2, 860, 529],
  [10, 3, 3310, 1331], [20, 3, 455, 216], [25, 3, 244, 125],
] as const;

/** A plan with equal instalments whose interest and cash price come out in whole rupees. */
export function pickEqualPlan(rng: Rng, n: 2 | 3): Plan {
  const [rate, , unit, each] = rng.pick(EQUAL.filter((e) => e[1] === n));
  const k = 20 * Math.max(1, Math.round((rng.int(1_60_000, 4_00_000) / unit) / 20));
  const owed = unit * k;
  const down = 10_000 * Math.round((owed * (0.15 + 0.25 * rng.next())) / 10_000);
  const pay = Array.from({ length: n }, () => each * k);
  const lines = hireSchedule(owed, rate, pay);
  return { cash: owed + down, down, rate, parts: lines.map((l) => l.principal), pay, lines, interest: lines.reduce((s, l) => s + l.interest, 0) };
}

export { cashPriceOf };
export const NTH = ['first', 'second', 'third', 'fourth', 'fifth'] as const;
