/** T30 shared pieces: dealers and their goods, values of z, cases of price breaks and of goods that lose their value. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import type { OptionFormat } from '../C/costing.shared';
import { bestLot, bestPurchase, criticalRatio, priceBands, upTo, type Band, type BandPlan, type Buying, type Prices, type Season } from '@/engine/operations/stockpoints';
import { drawUntil, whole } from './T03.shared';

export { twoMarks } from '../C/C10.shared';
export { ONE_PLACE, UNITS, column, dec } from './T02.shared';
export { distinct } from './T03.shared';
export { drawUntil, whole };

export const PCT1: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };

export interface Dealer { firm: string; goods: string }
const DEALERS: Dealer[] = [
  { firm: 'Lohit Hardware', goods: 'door locks' },
  { firm: 'Manjira Stores', goods: 'steel buckets' },
  { firm: 'Indravati Electricals', goods: 'ceiling lamps' },
  { firm: 'Betwa Cycles', goods: 'bicycle tyres' },
  { firm: 'Ghaghra Sanitary', goods: 'water taps' },
  { firm: 'Sabari Stationers', goods: 'packs of paper' },
  { firm: 'Penna Kitchenware', goods: 'pressure pans' },
  { firm: 'Mahanadi Paints', goods: 'tins of paint' },
  { firm: 'Vamsa Tools', goods: 'hand saws' },
  { firm: 'Rihand Textiles', goods: 'bed sheets' },
];
export const pickDealer = (rng: Rng): Dealer => rng.pick(DEALERS);

/** Chance of not running out, in per cent, with the z that the question gives for it. */
export interface Service { chance: number; z: number }
export const SERVICES: readonly Service[] = [{ chance: 90, z: 1.28 }, { chance: 95, z: 1.65 }, { chance: 95, z: 1.64 }, { chance: 98, z: 2.05 }, { chance: 99, z: 2.33 }];
export const zNote = (s: Service): string => `For a chance of ${s.chance}%, take z = ${s.z} (normal curve, one side).`;
export const NORMAL = 'The sales of each day follow the normal curve and do not depend on the days before.';
export const NEAREST = 'Round a safety stock to the nearest whole unit.';

/** 2 decimal places only where they are needed: '₹ 45' or '₹ 42.50'. */
export const price = (n: number): string => `₹ ${Number.isInteger(n) ? n.toLocaleString('en-IN') : toDecimals(n, 2)}`;

export interface PriceCase { buying: Buying; bands: Band[]; plans: BandPlan[]; at: number; best: { lot: number; price: number; total: number } }
/**
 * Prices that fall in steps. The economic lot is whole and possible at the price with number `at`; for all lower
 * prices it is too small. The cost of each lot that has to be compared is whole.
 */
export function priceCase(rng: Rng, bands: 3 | 4): PriceCase | null {
  const at = rng.int(0, bands - 2);
  // Whether the economic lot is to win, or a larger one.
  const stay = rng.bool();
  return drawUntil(() => {
    const top = rng.pick([20, 25, 40, 50, 60, 80, 100, 120, 200, 300, 400]);
    const cuts = [0, rng.pick(stay ? [0.5, 1, 2] : [1, 2, 3, 4, 5])];
    while (cuts.length < bands) cuts.push(cuts.at(-1)! + rng.pick(stay ? [0.5, 1, 1.5] : [1, 2, 3, 4]));
    const prices = cuts.map((c) => (top * (100 - c)) / 100);
    const rate = rng.pick([10, 12, 15, 20, 25, 30]) / 100;
    const [lot, runs] = [50 * rng.int(4, 30), rng.int(4, stay ? 14 : 30)];
    const buying = { demand: lot * runs, perOrder: (lot * rate * prices[at]!) / (2 * runs), rate };
    if (!whole(...prices.map((p) => p * 2), buying.perOrder / 10) || buying.perOrder < 50 || buying.perOrder > 3000) return null;
    buying.perOrder = Math.round(buying.perOrder);
    const starts = [1];
    for (let i = 1; i < bands; i++) {
      if (i <= at) starts.push(50 * Math.max(1, Math.round((lot * (0.3 + 0.55 * (i / (at + 1)))) / 50)));
      else starts.push(100 * Math.round(((i === at + 1 ? lot : starts.at(-1)!) * rng.pick(stay ? [1.5, 2, 2.5, 3] : [1.25, 1.5, 2, 2.5])) / 100));
    }
    const table = prices.map((p, i) => ({ from: starts[i]!, price: p }));
    // A lot must not last for more than a year.
    if (starts.at(-1)! > buying.demand) return null;
    if (table.some((x, i) => i > 0 && x.from <= table[i - 1]!.from)) return null;
    const plans = priceBands(buying, table);
    if (!plans.every((x, i) => x.fit === (i < at ? 'beyond' : i === at ? 'yes' : 'raise'))) return null;
    // An economic lot that is not possible has to lie well away from the limit of its price.
    if (plans.some((x, i) => i > at && x.from - x.ideal < 20) || plans.some((x, i) => i < at && x.ideal - table[i + 1]!.from < 20)) return null;
    plans[at]!.lot = lot;
    const best = bestLot(buying, table);
    const totals = plans.filter((x) => x.fit !== 'beyond').map((x) => ({ lot: x.lot, ...costs(buying, x.lot, x.price) }));
    if (!totals.every((t) => whole(t.purchase, t.ordering, t.holding))) return null;
    const [first, second] = totals.map((t) => t.total).sort((a, b) => a - b) as [number, number];
    if (second - first < 100 || (Math.round(best.lot) === lot) !== stay) return null;
    return { buying, bands: table, plans, at, best: { lot: Math.round(best.lot), price: best.price, total: Math.round(first) } };
  });
}
/** The three costs of a year for a lot, freed from the last decimals of a product. */
export function costs(b: Buying, lot: number, p: number) {
  const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
  const [purchase, ordering, holding] = [tidy(b.demand * p), tidy((b.demand / lot) * b.perOrder), tidy((lot / 2) * p * b.rate)];
  return { purchase, ordering, holding, total: tidy(purchase + ordering + holding) };
}
export const bandText = (bands: readonly Band[], i: number): string => {
  const next = bands[i + 1];
  return next ? `${bands[i]!.from.toLocaleString('en-IN')} to ${(next.from - 1).toLocaleString('en-IN')}` : `${bands[i]!.from.toLocaleString('en-IN')} and more`;
};

export interface Perishable { firm: string; goods: string; before: string; after: string }
const PERISHABLES: Perishable[] = [
  { firm: 'Chitra Gifts', goods: 'rakhis', before: 'for the festival', after: 'after the festival' },
  { firm: 'Aksha Papers', goods: 'wall calendars', before: 'for the new year', after: 'in February' },
  { firm: 'Phoolwari Stall', goods: 'bunches of roses', before: 'for the day', after: 'in the evening' },
  { firm: 'Madhur Bakery', goods: 'plum cakes', before: 'for Christmas', after: 'after Christmas' },
  { firm: 'Deepam Traders', goods: 'boxes of lamps', before: 'for Diwali', after: 'after Diwali' },
  { firm: 'Maidan Sports', goods: 'fan scarves', before: 'for the final match', after: 'after the match' },
  { firm: 'Rasika Fruits', goods: 'crates of mangoes', before: 'for the weekend', after: 'on Monday' },
  { firm: 'Utsav Prints', goods: 'fair posters', before: 'for the village fair', after: 'after the fair' },
];
export const pickPerishable = (rng: Rng): Perishable => rng.pick(PERISHABLES);

const PATTERNS = [
  [10, 20, 40, 20, 10], [10, 25, 30, 20, 15], [5, 20, 35, 25, 15], [15, 25, 30, 20, 10], [20, 25, 25, 20, 10], [10, 15, 25, 30, 20], [5, 15, 30, 30, 20], [15, 30, 25, 20, 10],
] as const;
export interface SeasonCase { season: Season; prices: Prices; ratio: number; cumulative: number[]; best: number; index: number }
export function seasonCase(rng: Rng): SeasonCase | null {
  const index = rng.int(1, 3);
  return drawUntil(() => {
    const [step, first] = [rng.pick([10, 20, 50]), rng.int(3, 12)];
    const season = { demand: [0, 1, 2, 3, 4].map((k) => step * (first + k)), chance: rng.pick(PATTERNS).map((p) => p / 100) };
    const cost = 5 * rng.int(4, 60);
    const prices = { cost, sale: cost + 5 * rng.int(2, 60), left: Math.max(0, cost - 5 * rng.int(2, 60)) };
    const ratio = criticalRatio(prices);
    const cumulative = upTo(season.chance);
    if (prices.left < 5 || prices.sale > 3 * cost || !whole(ratio * 1000) || cumulative.some((p) => Math.abs(p - ratio) < 0.02)) return null;
    const best = bestPurchase(season, prices);
    return season.demand.indexOf(best) === index ? { season, prices, ratio: Math.round(ratio * 1000) / 1000, cumulative, best, index } : null;
  });
}
/** '25%' for 0.25, with up to one decimal place. */
export const share = (p: number): string => `${Number(toDecimals(100 * p, 1))}%`;
