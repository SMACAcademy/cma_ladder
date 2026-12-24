/**
 * When to order and how much, if demand varies by chance or the price falls with the lot.
 *
 *   spread over some days:   standard deviation of a day × √days (days that do not influence each other)
 *   reorder point:           average use in the lead time + z × spread over the lead time
 *   order at a review:       average use in (review + lead time) + z × spread over both − stock in hand − stock on order
 *   price breaks:            the economic lot of each price, moved up to the least lot at which the price is given
 *   one single purchase:     order more while the chance of demand ≤ order is below loss of one too few ÷ both losses
 *
 * Pure functions. The value of z and the chances are taken as given, so that the figures agree with a printed table.
 */
import { normalArea } from '../stats/distribution';
import { levelThatPays, stockForLevel } from './spares';

/** Standard deviation of the use of several days, from that of a single day. */
export function spreadOver(sd: number, days: number): number {
  if (sd < 0 || days < 0) throw new RangeError('deviation and days must not be below zero');
  return sd * Math.sqrt(days);
}

/** Chance that a normal demand stays at or below its average + z deviations. */
export const chanceBelow = (z: number): number => (z < 0 ? 0.5 - normalArea(-z) : 0.5 + normalArea(z));

/** Average shortage of an order cycle, in deviations, when the stock covers the average + z deviations. */
export const shortageAt = (z: number): number => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI) - z * (1 - chanceBelow(z));

export interface Demand {
  /** Average use of a day and its standard deviation. */
  mean: number;
  sd: number;
}
export interface Cover {
  average: number;
  spread: number;
  safety: number;
  level: number;
}
/** Use to be covered for a number of days: the average, and a safety stock rounded to whole units if asked for. */
export function cover({ mean, sd }: Demand, days: number, z: number, wholeUnits = false): Cover {
  const average = mean * days;
  const spread = spreadOver(sd, days);
  const safety = wholeUnits ? Math.round(z * spread) : z * spread;
  return { average, spread, safety, level: average + safety };
}

/** Stock at which a fixed quantity is ordered. */
export const reorderPoint = (d: Demand, lead: number, z: number, wholeUnits = false): Cover => cover(d, lead, z, wholeUnits);

/** Quantity ordered at a review, with stock in hand and on order; never below zero. */
export const reviewOrder = (d: Demand, review: number, lead: number, z: number, inHand: number, onOrder = 0, wholeUnits = false): number =>
  Math.max(0, cover(d, review + lead, z, wholeUnits).level - inHand - onOrder);

/** Average stock: half of what comes in at a time, and the safety stock. */
export const averageStock = (lot: number, safety: number): number => lot / 2 + safety;

// ---------------------------------------------------------------- price breaks

export interface Band {
  /** Smallest lot at which this price is given. */
  from: number;
  price: number;
}
export interface Buying {
  demand: number;
  perOrder: number;
  /** Holding cost of a year as a share of the price. */
  rate: number;
}
export interface BandPlan extends Band {
  /** Economic lot at this price, whether it can be bought at this price or not. */
  ideal: number;
  /** `yes`: the economic lot lies in the band. `raise`: it is too small for the price. `beyond`: a lower price is given for it already. */
  fit: 'yes' | 'raise' | 'beyond';
  /** Best lot at this price; for `beyond` the band is out of the running, and the lot is not a number. */
  lot: number;
}
export interface LotCost {
  purchase: number;
  ordering: number;
  holding: number;
  total: number;
}
export function costOfLot({ demand, perOrder, rate }: Buying, lot: number, price: number): LotCost {
  const [purchase, ordering, holding] = [demand * price, (demand / lot) * perOrder, (lot / 2) * price * rate];
  return { purchase, ordering, holding, total: purchase + ordering + holding };
}
export function priceBands(b: Buying, bands: readonly Band[]): BandPlan[] {
  if (bands.some((x, i) => i > 0 && (x.from <= bands[i - 1]!.from || x.price >= bands[i - 1]!.price))) throw new RangeError('lots must rise and prices fall from band to band');
  return bands.map((x, i) => {
    const ideal = Math.sqrt((2 * b.demand * b.perOrder) / (b.rate * x.price));
    const next = bands[i + 1]?.from ?? Infinity;
    const fit = ideal < x.from - 1e-9 ? 'raise' : ideal >= next - 1e-9 ? 'beyond' : 'yes';
    return { ...x, ideal, fit, lot: fit === 'raise' ? x.from : fit === 'yes' ? ideal : NaN };
  });
}
/** The cheapest lot over all bands. */
export function bestLot(b: Buying, bands: readonly Band[]): { lot: number; price: number; cost: LotCost } {
  return priceBands(b, bands)
    .filter((x) => x.fit !== 'beyond')
    .map((x) => ({ lot: x.lot, price: x.price, cost: costOfLot(b, x.lot, x.price) }))
    .reduce((a, x) => (x.cost.total < a.cost.total ? x : a));
}

// ---------------------------------------------------------------- one single purchase

export interface Season {
  /** Possible demands in rising order, and the chance of each. */
  demand: readonly number[];
  chance: readonly number[];
}
export interface Prices {
  sale: number;
  cost: number;
  /** What a unit left over still brings. */
  left: number;
}
export const lossTooFew = (p: Prices): number => p.sale - p.cost;
export const lossTooMany = (p: Prices): number => p.cost - p.left;
/** Chance of having enough at which one more unit costs as much as it brings. */
export const criticalRatio = (p: Prices): number => levelThatPays(lossTooFew(p), lossTooMany(p));

/** Chances added up: demand of at most this number. Rounded to keep the sums of a printed table. */
export function upTo(chance: readonly number[]): number[] {
  let s = 0;
  return chance.map((p) => (s = Math.round((s + p) * 1e6) / 1e6));
}
/** The first demand in the table whose chance of being enough reaches the critical ratio. */
export const bestPurchase = (s: Season, p: Prices): number => s.demand[stockForLevel(upTo(s.chance), criticalRatio(p))]!;

const expected = (s: Season, f: (d: number) => number) => s.demand.reduce((t, d, i) => t + s.chance[i]! * f(d), 0);
export const expectedSales = (s: Season, order: number): number => expected(s, (d) => Math.min(d, order));
/** Average loss from units too many and too few, against a purchase that hits the demand each time. */
export const expectedLoss = (s: Season, p: Prices, order: number): number => expected(s, (d) => Math.max(0, order - d) * lossTooMany(p) + Math.max(0, d - order) * lossTooFew(p));
export const expectedProfit = (s: Season, p: Prices, order: number): number => expected(s, (d) => Math.min(d, order) * p.sale + Math.max(0, order - d) * p.left) - order * p.cost;
