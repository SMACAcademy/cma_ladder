/**
 * Capital rationing beyond one budget: whole projects under several budgets with conditions between them, projects that
 * can be split over several budgets (a linear programme, solved exactly), projects that can wait a year, and what the
 * dual price of a budget says about loans and new proposals. Money in one unit throughout, rates in percent a year.
 */
import { plan, shadowPrices, solve, total, hasEqualPlans } from '../operations/simplex';

const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

export interface Proposal {
  /** Outlay in each budget period. A minus figure is cash that the project frees in that period. */
  outlays: readonly number[];
  npv: number;
}
export interface Conditions {
  /** Pairs of which one at most may be taken. */
  clash?: readonly (readonly [number, number])[];
  /** [child, parent]: the first may be taken only together with the second. */
  needs?: readonly (readonly [number, number])[];
  /** Projects that must be taken. */
  must?: readonly number[];
}
export interface Selection {
  picks: number[];
  outlays: number[];
  npv: number;
}

/** Does a set keep every condition between projects? */
export const keepsConditions = (picks: readonly number[], c: Conditions): boolean =>
  !(c.clash ?? []).some(([a, b]) => picks.includes(a) && picks.includes(b)) &&
  !(c.needs ?? []).some(([child, parent]) => picks.includes(child) && !picks.includes(parent)) &&
  (c.must ?? []).every((m) => picks.includes(m));

/** Every set of `n` projects, the empty one first. */
export const allSets = (n: number): number[][] =>
  Array.from({ length: 2 ** n }, (_, mask) => Array.from({ length: n }, (_, i) => i).filter((i) => Math.floor(mask / 2 ** i) % 2 === 1));

/** Every set of whole projects that keeps all budgets and conditions, highest total NPV first. */
export function feasibleSets(ps: readonly Proposal[], budgets: readonly number[], conditions: Conditions = {}): Selection[] {
  return allSets(ps.length)
    .filter((picks) => keepsConditions(picks, conditions))
    .map((picks) => ({ picks, outlays: budgets.map((_, t) => sum(picks.map((i) => at(at(ps, i).outlays, t)))), npv: sum(picks.map((i) => at(ps, i).npv)) }))
    .filter((s) => s.outlays.every((x, t) => x <= at(budgets, t) + 1e-9))
    .sort((a, b) => b.npv - a.npv);
}

export interface SplitPlan {
  shares: number[];
  npv: number;
  /** NPV gained by one more rupee of each budget. */
  prices: number[];
  /** NPV gained by letting a project be done more than once over, for one more whole project. */
  capPrices: number[];
  /** Another plan earns as much, or a price may be read in two ways. */
  unsure: boolean;
}
/** Best shares (0 to 1) of projects that can be split, under several budgets. Outlays, NPVs and budgets are whole numbers of nil or more. */
export function splitPlan(ps: readonly Proposal[], budgets: readonly number[]): SplitPlan {
  const n = ps.length;
  const limits = [
    ...budgets.map((rhs, t) => ({ takes: ps.map((p) => at(p.outlays, t)), rhs })),
    ...ps.map((_, i) => ({ takes: ps.map((__, j) => (i === j ? 1 : 0)), rhs: 1 })),
  ];
  const { tables, tie } = solve({ worth: ps.map((p) => p.npv), limits });
  const last = at(tables, tables.length - 1);
  const value = (f: { numerator: number; denominator: number }) => f.numerator / f.denominator;
  const prices = shadowPrices(last).map(value);
  // A basic variable at nil leaves more than one set of dual prices.
  const thin = last.rhs.some((f) => f.numerator === 0);
  return { shares: plan(last).slice(0, n).map(value), npv: value(total(last)), prices: prices.slice(0, budgets.length), capPrices: prices.slice(budgets.length), unsure: tie || thin || hasEqualPlans(last) };
}

/** NPV that is lost, in money of today, when a project with the same outlay and NPV starts a year later. */
export const lossByWaiting = (npv: number, ratePct: number, factor = 1 / (1 + ratePct / 100)): number => npv - npv * factor;

export interface Timing {
  /** Projects of this year; the others start next year. */
  now: number[];
  /** Total NPV in money of today. */
  npv: number;
}
/** Which whole projects to start now and which next year, all of them taken up, highest total NPV first. */
export function startsWithin(ps: readonly { outlay: number; npv: number }[], budget: number, factor: number): Timing[] {
  return allSets(ps.length)
    .filter((now) => sum(now.map((i) => at(ps, i).outlay)) <= budget)
    .map((now) => ({ now, npv: sum(ps.map((p, i) => (now.includes(i) ? p.npv : p.npv * factor))) }))
    .sort((a, b) => b.npv - a.npv);
}

/**
 * The highest rate at which one more rupee now is worth borrowing for a year. The rupee brings 1 + `priceNow`. The
 * repayment of 1 + r costs its present value and, if it is paid out of next year's budget, also what that budget would earn.
 */
export const highestLoanRate = (priceNow: number, capitalPct: number, priceNext = 0): number =>
  ((1 + priceNow) / (1 / (1 + capitalPct / 100) + priceNext) - 1) * 100;

/** The NPV that a further project must have to earn a place: its outlays at the dual prices of the budgets. */
export const npvNeeded = (outlays: readonly number[], prices: readonly number[]): number => sum(outlays.map((x, t) => x * at(prices, t)));
