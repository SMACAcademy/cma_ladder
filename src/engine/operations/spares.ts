/**
 * How many spare parts to hold, when the need for them comes by chance.
 *
 *   service level that pays:   loss for one part too few ÷ (loss for one too few + loss for one too many)
 *   stock for a lead time:     the smallest number S for which P(need ≤ S) reaches the level; buffer stock = S − average need
 *   parts with the machine:    the Nth part pays while P(need ≥ N) × loss without it ≥ its price
 *
 * Pure functions. Chances are taken as given, so that the figures agree with a printed table.
 */
import { poissonUpTo } from '../stats/distribution';

/** The chance of having enough at which one more part costs as much as it saves. */
export function levelThatPays(tooFew: number, tooMany: number): number {
  if (!(tooFew > 0) || !(tooMany > 0)) throw new RangeError('both losses must be above zero');
  return tooFew / (tooFew + tooMany);
}

/** P(need ≤ 0), P(need ≤ 1) … P(need ≤ most) for needs that come by chance at an average of `mean`, rounded as in a printed table. */
export function chanceTable(mean: number, most: number, dp = 3): number[] {
  if (!(mean > 0)) throw new RangeError('the average need must be above zero');
  return Array.from({ length: most + 1 }, (_, r) => Math.round(10 ** dp * poissonUpTo(Math.exp(-mean), mean, r)) / 10 ** dp);
}

/** The smallest stock whose chance of being enough reaches the level. `upTo[s]` is the chance that at most s parts are needed. */
export function stockForLevel(upTo: readonly number[], level: number): number {
  const s = upTo.findIndex((p) => p >= level - 1e-12);
  if (s < 0) throw new RangeError('the table ends before the level is reached');
  return s;
}

/** Chance that at least n parts are needed, from the chances of needing exactly 0, 1, 2 … */
export const chanceOfAtLeast = (exactly: readonly number[], n: number): number => exactly.reduce((t, p, k) => t + (k >= n ? p : 0), 0);

/** How many capital spares to buy with the machine. A part that is never needed is worth nothing. */
export function sparesWithMachine(exactly: readonly number[], price: number, loss: number): number {
  let n = 0;
  while (n + 1 < exactly.length && chanceOfAtLeast(exactly, n + 1) * loss >= price - 1e-9) n++;
  return n;
}

/** Expected cost of buying n capital spares: their price, and the loss for each part that is missing. */
export const costOfSpares = (exactly: readonly number[], n: number, price: number, loss: number): number =>
  n * price + exactly.reduce((t, p, k) => t + p * Math.max(0, k - n) * loss, 0);
