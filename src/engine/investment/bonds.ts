/**
 * Bonds: price from a required yield, yield from a price, yield to call, realised yield, price between two coupon dates,
 * and spot and forward rates. Rates are percentages for one period; a half-yearly bond counts half-years and takes half the
 * coupon and half the yearly yield. Money comes back unrounded.
 */
import { discount, growth } from '../finance/annuity';
import { annuityFactor, pvFactor } from '../finance/investment';

/** Value today of `n` coupons and the sum repaid with the last of them; `dp` rounds both factors as a table does. */
export const bondPrice = (coupon: number, redemption: number, yieldPct: number, n: number, dp?: number): number =>
  coupon * annuityFactor(yieldPct, n, dp) + redemption * pvFactor(yieldPct, n, dp);

/** Value today of any payments at the ends of periods 1, 2, 3 and so on. */
export const worthOf = (flows: readonly number[], yieldPct: number): number => flows.reduce((v, x, i) => v + x * discount(yieldPct, i + 1), 0);

/** The rate for one period at which the payments are worth the price; between -50% and 300%. */
export function yieldOf(price: number, flows: readonly number[]): number {
  let [low, high] = [-50, 300];
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    if (worthOf(flows, mid) > price) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
/** The payments of a level bond. */
export const bondFlows = (coupon: number, redemption: number, n: number): number[] => Array.from({ length: n }, (_, i) => coupon + (i === n - 1 ? redemption : 0));
export const bondYield = (price: number, coupon: number, redemption: number, n: number): number => yieldOf(price, bondFlows(coupon, redemption, n));

/** The short formula: coupon and a yearly share of the gain, over price and redemption value, weighted; `weight` is the part of the redemption value. */
export const shortYield = (price: number, coupon: number, redemption: number, n: number, weight = 0.5): number =>
  ((coupon + (redemption - price) / n) / (weight * redemption + (1 - weight) * price)) * 100;

/** All coupons with what they earn until the last one is paid. */
export const couponsGrown = (coupon: number, reinvestPct: number, n: number): number => Array.from({ length: n }, (_, i) => coupon * growth(reinvestPct, i)).reduce((a, b) => a + b, 0);
/** Growth a period from the price paid to everything held at the end. */
export const realisedYield = (price: number, end: number, n: number): number => ((end / price) ** (1 / n) - 1) * 100;

/** Interest since the last coupon: `gone` of `span` days of a coupon period. */
export const accrued = (coupon: number, gone: number, span: number): number => (coupon * gone) / span;

/** The rate for the time from year `from` to year `to` that two spot rates imply, yearly. */
export const forwardRate = (spotFrom: number, from: number, spotTo: number, to: number): number => ((growth(spotTo, to) / growth(spotFrom, from)) ** (1 / (to - from)) - 1) * 100;
/** Value of yearly payments, each at the spot rate of its own year. */
export const worthAtSpots = (flows: readonly number[], spots: readonly number[]): number => flows.reduce((v, x, i) => v + x * discount(spots[i] as number, i + 1), 0);
/** The second-year discount factor hidden in the price of a two-year bond, once that of year 1 is known. */
export const nextFactor = (price: number, coupon: number, redemption: number, earlier: readonly number[]): number => (price - coupon * earlier.reduce((a, b) => a + b, 0)) / (coupon + redemption);
