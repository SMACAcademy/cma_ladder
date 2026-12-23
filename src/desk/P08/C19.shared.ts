/** Pieces shared by the written questions on contracts: the cast, a contract part-way, and the parts of a Contract Account. */
import type { RichText } from '@/content/types';
import { profitTaken, thirdsTaken } from '@/engine/costing/contract';
import type { Rng } from '@/generators/rng';
import type { Checkpoint } from '../types';
import { account, inr, unitsFor, type Entry } from './kit';

export const unitOf = unitsFor('C19');

const BUILDERS = ['Vetri Constructions', 'Konark Builders', 'Sangam Infra', 'Dhruva Projects', 'Palar Engineers', 'Himadri Constructions', 'Rewa Builders', 'Lohit Constructions', 'Betwa Engineers', 'Manjira Builders'] as const;
const WORKS = ['a school building', 'a flyover', 'a hospital block', 'a warehouse', 'a bus depot', 'an office block', 'a market hall', 'a footbridge', 'a sports hall', 'a row of shops'] as const;
export const pickBuilder = (rng: Rng): string => rng.pick(BUILDERS);
export const pickWork = (rng: Rng): string => rng.pick(WORKS);

export const YEAR_END = '31 March 2026';
export const SHARE_RULE =
  'Profit is taken by the usual costing convention: none if less than one-fourth of the contract price is certified, one-third of notional profit from one-fourth to below one-half, two-thirds from one-half on; that share is then multiplied by cash received ÷ work certified.';
export const AT_COST = 'Work not yet certified is valued at cost.';

export const FRACTION = ['none', 'one-third', 'two-thirds'] as const;

/** A contract between one-fourth and nearly done, whose profit figures are whole rupees. */
export function midway(rng: Rng) {
  const done = rng.pick([30, 35, 40, 45, 55, 60, 65, 70]);
  // 75% of two-thirds would make the profit taken and the profit held back the same figure.
  const paid = rng.pick(done < 50 ? [75, 80, 90] : [80, 85, 90]);
  const price = 100_000 * rng.int(18, 60);
  const certified = (price * done) / 100;
  const cash = (certified * paid) / 100;
  const notional = 3000 * Math.round((certified * (0.1 + 0.08 * rng.next())) / 3000);
  const uncertified = 1000 * Math.round((certified * (0.03 + 0.04 * rng.next())) / 1000);
  return { done, paid, price, certified, cash, notional, uncertified, cost: certified + uncertified - notional, thirds: thirdsTaken(certified, price) as 1 | 2, ...profitTaken({ notional, certified, price, cash }) };
}
export type Midway = ReturnType<typeof midway>;

/** Profit taken when the share is worked from a learner's own notional profit and work certified. */
export const takenFrom = (notional: number, certified: number, price: number, cash: number): number =>
  certified > 0 ? (notional * thirdsTaken(certified, price) * cash) / (3 * certified) : 0;

const sum = (side: readonly Entry[]) => side.reduce((t, e) => t + ((e[1] as number | null) ?? 0), 0);

/** The Contract Account in its three parts: cost of work, notional profit, and the share of profit. */
export function contractAccount(costs: readonly Entry[], leaving: readonly Entry[], c: Pick<Midway, 'certified' | 'uncertified' | 'notional' | 'taken' | 'reserve'>, extra: readonly Entry[] = []): RichText {
  const cost = sum(costs) - sum(leaving);
  return {
    text: '**Contract Account for the year ended 31 March 2026**\nThe three parts below are one account. On paper, rule off after each part and carry the balance down.',
    tables: [
      account('Contract Account: cost of the work', ['₹'], costs, [...leaving, ['By Cost of work to date c/d', cost]]),
      account('Contract Account: notional profit', ['₹'], [['To Cost of work to date b/d', cost], ['To Notional Profit c/d', c.notional]], [['By Work in Progress: work certified', c.certified], ...extra, ['By Work in Progress: work uncertified', c.uncertified]]),
      account('Contract Account: share of profit', ['₹'], [['To Costing Profit and Loss A/c', c.taken], ['To Work in Progress A/c (held back)', c.reserve]], [['By Notional Profit b/d', c.notional]]),
    ],
  };
}

export const shareNote = (c: Midway): string =>
  `${inr(c.certified)} ÷ ${inr(c.price)} = ${c.done}% of the price is certified, so ${FRACTION[c.thirds]} is taken: ${inr(c.notional)} × ${c.thirds}/3 × ${inr(c.cash)} ÷ ${inr(c.certified)} = ${inr(c.taken)}.`;

export const takenPoint = (c: Midway, own: (o: Readonly<Record<string, number>>) => number): Checkpoint => ({
  id: 'taken',
  label: 'Profit taken to the Costing Profit and Loss Account',
  unit: 'rupees',
  value: c.taken,
  tolerance: 1,
  look: `Compare the work certified with the contract price to choose the fraction, then multiply by cash received ÷ work certified.`,
  fromOwn: own,
});
