/**
 * Values of options on shares: put-call parity, the replicating portfolio, a tree of prices, the Black-Scholes model
 * with a dividend yield, and the Greeks. The tree and the normal area come from the real options of Paper 14.
 */
import { areaBelow, distances, neutralChance, rightOnTree, toLeave, toStart } from '../investment/realOptions';
import { innerValue, type OptionKind } from './optionPayoff';

export interface Pair {
  call: number;
  put: number;
  spot: number;
  strike: number;
  /** Worth today of ₹ 1 on the last day. */
  factor: number;
  /** Present value of the dividends due before the last day. */
  dividend?: number;
}
/** (Call + present value of X) − (put + share without the dividend): above nil if the call side is too dear. */
export const parityGap = ({ call, put, spot, strike, factor, dividend = 0 }: Pair): number => call + strike * factor - put - (spot - dividend);
export const callByParity = (p: Omit<Pair, 'call'>): number => -parityGap({ ...p, call: 0 });
export const putByParity = (p: Omit<Pair, 'put'>): number => parityGap({ ...p, put: 0 });

/** One step of a tree: the share is multiplied by `up` or `down`, ₹ 1 without risk by `growth`. */
export interface Step { up: number; down: number; growth: number }
const moves = ({ up, down, growth }: Step) => ({ up, down, ratePct: (growth - 1) * 100 });
export const chanceUp = (m: Step): number => neutralChance(moves(m));

export interface Copy {
  /** Shares held; below nil if they are sold short. */
  shares: number;
  /** Money lent today; below nil if it is borrowed. */
  lent: number;
  value: number;
}
/** Shares and a loan that pay `good` after a rise and `bad` after a fall. */
export function copyOf(spot: number, m: Step, good: number, bad: number): Copy {
  const shares = (good - bad) / (spot * (m.up - m.down));
  const lent = (good - shares * spot * m.up) / m.growth;
  return { shares, lent, value: shares * spot + lent };
}

export const onTree = (kind: OptionKind, spot: number, strike: number, m: Step, steps: number, american = false): number =>
  rightOnTree(spot, moves(m), steps, kind === 'call' ? toStart(strike) : toLeave(strike), american);
/** Worth of keeping an option for one more step when it pays its inner value then. */
export const oneStep = (kind: OptionKind, spot: number, strike: number, m: Step): number =>
  copyOf(spot, m, innerValue(kind, spot * m.up, strike), innerValue(kind, spot * m.down, strike)).value;

export interface Market {
  spot: number;
  strike: number;
  years: number;
  /** Risk-free rate, percent a year, compounded continuously. */
  ratePct: number;
  volatilityPct: number;
  /** Dividend yield, percent a year, compounded continuously. */
  yieldPct?: number;
}
const held = (k: Market) => k.spot * Math.exp((-(k.yieldPct ?? 0) / 100) * k.years);
export const dOf = (k: Market): { d1: number; d2: number } => distances({ worth: held(k), price: k.strike, years: k.years, ratePct: k.ratePct, volatilityPct: k.volatilityPct });
/** Height of the normal curve. */
export const curveAt = (z: number): number => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);

export interface Greeks { value: number; delta: number; gamma: number; theta: number; vega: number; rho: number }
/** Theta for a year, vega and rho for a change of 1.00 (100 points) in volatility and rate. */
export function greeks(kind: OptionKind, k: Market): Greeks {
  const { d1, d2 } = dOf(k);
  const [q, r, v, t] = [(k.yieldPct ?? 0) / 100, k.ratePct / 100, k.volatilityPct / 100, k.years];
  const [keep, pv] = [Math.exp(-q * t), k.strike * Math.exp(-r * t)];
  const s = kind === 'call' ? 1 : -1;
  const [n1, n2] = [areaBelow(s * d1), areaBelow(s * d2)];
  const curve = curveAt(d1);
  return {
    value: s * (k.spot * keep * n1 - pv * n2),
    delta: s * keep * n1,
    gamma: (keep * curve) / (k.spot * v * Math.sqrt(t)),
    theta: (-k.spot * keep * curve * v) / (2 * Math.sqrt(t)) - s * r * pv * n2 + s * q * k.spot * keep * n1,
    vega: k.spot * keep * curve * Math.sqrt(t),
    rho: s * t * pv * n2,
  };
}
export const modelValue = (kind: OptionKind, k: Market): number => greeks(kind, k).value;

/** Area to the left of z from two neighbours of a printed table, on the straight line between them. */
export const between = (z: number, low: number, areaLow: number, high: number, areaHigh: number): number => areaLow + ((z - low) / (high - low)) * (areaHigh - areaLow);
