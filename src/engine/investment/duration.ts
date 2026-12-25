/**
 * Duration, convexity and matching a horizon. Payments come at the ends of periods 1, 2, 3 and so on; the yield is a
 * percentage for one period, and durations come out in periods.
 */
import { discount } from '../finance/annuity';
import { worthOf } from './bonds';

/** Average time until the payments, each weighted by its present value. */
export const macaulay = (flows: readonly number[], yieldPct: number): number =>
  flows.reduce((v, x, i) => v + (i + 1) * x * discount(yieldPct, i + 1), 0) / worthOf(flows, yieldPct);

/** Fall of the price in per cent for a rise of the yield by one point; `perYear` is the number of compounding periods in a year, with a yearly yield. */
export const modified = (duration: number, yieldPct: number, perYear = 1): number => duration / (1 + yieldPct / 100 / perYear);

/** Second derivative of the price to the yield, over the price: the sum of t(t + 1) × present value ÷ (price × (1 + y)²). */
export const convexity = (flows: readonly number[], yieldPct: number): number =>
  flows.reduce((v, x, i) => v + (i + 1) * (i + 2) * x * discount(yieldPct, i + 1), 0) / worthOf(flows, yieldPct) / (1 + yieldPct / 100) ** 2;

/** Change of the price in per cent for a move of the yield in percentage points: − duration × move, and half of convexity × move². */
export const changeOf = (modifiedDuration: number, move: number, convex = 0): number => -modifiedDuration * move + (convex * move * move) / 200;

/** Duration measured from prices at a lower and a higher yield, `move` points away on each side. */
export const effectiveDuration = (price: number, atLower: number, atHigher: number, move: number): number => ((atLower - atHigher) / (2 * price * move)) * 100;

/** Duration of a bond that sells at its repayment value and pays its yield as a coupon. */
export const parDuration = (yieldPct: number, n: number): number => (1 - discount(yieldPct, n)) * (1 + 100 / yieldPct);

/** Weighted by market value. */
export const portfolioDuration = (values: readonly number[], durations: readonly number[]): number =>
  values.reduce((s, v, i) => s + v * (durations[i] as number), 0) / values.reduce((a, b) => a + b, 0);

/** The part of the money, from 0 to 1, that belongs in the longer bond so that the average duration is `target`. */
export const shareOfLonger = (target: number, shorter: number, longer: number): number => (target - shorter) / (longer - shorter);
