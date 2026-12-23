/**
 * The learning curve under the cumulative average time model.
 *
 *   average time for x units = time of the first unit × x^b,  b = log(rate) ÷ log 2
 *
 * so the average falls to `rate` per cent of itself whenever the total made so far doubles. Rates in per cent.
 * Pure functions; the caller rounds.
 */
function positive(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}

/** A rate of 100% means no learning. At 50% or less a second unit would take no time at all. */
function rateOf(rate: number): number {
  if (!(rate > 50 && rate <= 100)) throw new RangeError(`the learning rate must be above 50% and at most 100%, got ${rate}`);
  return rate / 100;
}

/** The index b of the curve, nil or negative: −0.3219 at 80%. */
export const learningIndex = (rate: number): number => Math.log(rateOf(rate)) / Math.log(2);

/** The factor x^b by which the first time is multiplied. Exact at 1, 2, 4, 8 and so on. */
export function learningFactor(units: number, rate: number): number {
  const doublings = Math.log2(positive('units', units));
  if (units < 1) throw new RangeError(`units must be 1 or more, got ${units}`);
  return Number.isInteger(doublings) ? rateOf(rate) ** doublings : units ** learningIndex(rate);
}

export const averageTime = (first: number, units: number, rate: number): number => positive('first time', first) * learningFactor(units, rate);
export const totalTime = (first: number, units: number, rate: number): number => averageTime(first, units, rate) * units;

/** Time for the units after `made` up to `made + more`. */
export const extraTime = (first: number, made: number, more: number, rate: number): number =>
  totalTime(first, made + positive('more units', more), rate) - (made === 0 ? 0 : totalTime(first, made, rate));
