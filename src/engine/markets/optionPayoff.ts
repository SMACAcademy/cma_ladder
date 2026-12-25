/**
 * Options at expiry: what a mixture of shares, calls and puts on one share brings, its cost, its largest gain and loss,
 * and the prices at which it breaks even. All figures are per share of one contract unit and come back unrounded.
 */
export type OptionKind = 'call' | 'put';

export interface Leg {
  kind: OptionKind | 'share';
  /** Exercise price; for a share the price at which it was bought or sold short. */
  strike: number;
  /** Premium per share; nil for a share. */
  premium: number;
  /** Above nil if bought, below nil if written or sold short. */
  qty: number;
}

export const bought = (kind: OptionKind, strike: number, premium: number, qty = 1): Leg => ({ kind, strike, premium, qty });
export const written = (kind: OptionKind, strike: number, premium: number, qty = 1): Leg => ({ kind, strike, premium, qty: -qty });
/** A share held since it cost `price`, or sold short at that price with qty −1. */
export const share = (price: number, qty = 1): Leg => ({ kind: 'share', strike: price, premium: 0, qty });

/** What an option brings its holder at once, never below nil. */
export const innerValue = (kind: OptionKind, spot: number, strike: number): number => Math.max(0, kind === 'call' ? spot - strike : strike - spot);
export const timeValue = (kind: OptionKind, spot: number, strike: number, premium: number): number => premium - innerValue(kind, spot, strike);

/** Pay-off at expiry before premiums; for a share the change since it was bought. */
const legPayOff = (l: Leg, s: number): number => l.qty * (l.kind === 'share' ? s - l.strike : innerValue(l.kind, s, l.strike));
export const payOff = (legs: readonly Leg[], s: number): number => legs.reduce((sum, l) => sum + legPayOff(l, s), 0);
/** Net premium paid (above nil) or received (below nil). */
export const netPremium = (legs: readonly Leg[]): number => legs.reduce((sum, l) => sum + l.qty * l.premium, 0);
/** Gain (above nil) or loss at expiry, after premiums. */
export const resultAt = (legs: readonly Leg[], s: number): number => payOff(legs, s) - netPremium(legs);

/** Prices at which the line of the result bends, in order; nil comes first. */
const corners = (legs: readonly Leg[]): number[] => [...new Set([0, ...legs.filter((l) => l.kind !== 'share').map((l) => l.strike)])].sort((a, b) => a - b);
/** Rise of the result per rupee above the highest exercise price. */
const lastSlope = (legs: readonly Leg[]): number => legs.reduce((sum, l) => sum + (l.kind === 'put' ? 0 : l.qty), 0);

export interface Extremes {
  /** Infinity if there is no limit. */
  most: number;
  /** −Infinity if there is no limit. */
  least: number;
}
export function extremes(legs: readonly Leg[]): Extremes {
  const values = corners(legs).map((s) => resultAt(legs, s));
  const slope = lastSlope(legs);
  return { most: slope > 0 ? Infinity : Math.max(...values), least: slope < 0 ? -Infinity : Math.min(...values) };
}

/** Prices at which the result passes from loss to gain or back, in order. */
export function breakEvens(legs: readonly Leg[]): number[] {
  const at = corners(legs);
  const ends = [...at, (at[at.length - 1] as number) + 1];
  const out: number[] = [];
  for (let i = 0; i + 1 < ends.length; i++) {
    const [a, b] = [ends[i] as number, ends[i + 1] as number];
    const [ra, rb] = [resultAt(legs, a), resultAt(legs, b)];
    const slope = (rb - ra) / (b - a);
    const last = i + 2 === ends.length;
    if (Math.abs(slope) < 1e-12) continue;
    const x = a - ra / slope;
    if (x >= a - 1e-9 && (last || x <= b + 1e-9) && !out.some((y) => Math.abs(y - x) < 1e-9)) out.push(x);
  }
  return out;
}

export interface Limits { low: number; high: number }
/** Limits of a European option on a share without dividend; `factor` is the present value of ₹ 1 due at expiry. */
export const europeanLimits = (kind: OptionKind, spot: number, strike: number, factor: number): Limits =>
  kind === 'call' ? { low: Math.max(0, spot - strike * factor), high: spot } : { low: Math.max(0, strike * factor - spot), high: strike * factor };
