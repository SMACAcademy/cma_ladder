/**
 * Models in which returns depend on one or a few common factors: the single index model (total risk in two parts, covariance
 * from betas, the best portfolio by a cut-off rate) and the arbitrage pricing model. Returns are in percent, variances in
 * percent squared.
 */
import { roundTo } from '../math/round';

const tidy = (x: number): number => roundTo(x, 9);
const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const at = (xs: readonly number[], i: number): number => xs[i] as number;

/** What has to be estimated for n securities: with the index model, and with a covariance for every pair. */
export const estimatesWithIndex = (n: number): number => 3 * n + 2;
export const estimatesByPairs = (n: number): number => (n * (n + 3)) / 2;

export const indexCovariance = (betaA: number, betaB: number, marketVariance: number): number => tidy(betaA * betaB * marketVariance);
export const totalVariance = (beta: number, marketVariance: number, own: number): number => tidy(beta * beta * marketVariance + own);

export interface Member {
  weight: number;
  beta: number;
  /** Variance of the part of the return that the index does not explain. */
  own: number;
}
/** Risk of a portfolio if the own parts of its members are not related to each other. */
export function portfolioInIndexModel(members: readonly Member[], marketVariance: number): { beta: number; market: number; own: number; total: number } {
  const beta = add(members.map((m) => m.weight * m.beta));
  const own = add(members.map((m) => m.weight ** 2 * m.own));
  return { beta: tidy(beta), market: tidy(beta * beta * marketVariance), own: tidy(own), total: tidy(beta * beta * marketVariance + own) };
}

export interface Candidate {
  /** Expected return less the risk-free rate, in points. */
  excess: number;
  beta: number;
  own: number;
}
export interface Ranked {
  /** Place of the share in the list that was given. */
  index: number;
  ratio: number;
  /** excess × beta ÷ own variance, and beta squared ÷ own variance. */
  reward: number;
  load: number;
  /** Cut-off rate after this share. */
  cut: number;
}
/** The best risky portfolio without short sales: shares in the order of excess return to beta, kept while the ratio beats the cut-off rate. All betas are positive. */
export function bestByCutOff(shares: readonly Candidate[], marketVariance: number): { ranked: Ranked[]; cutOff: number; taken: number; weights: number[] } {
  if (shares.some((s) => s.beta <= 0 || s.own <= 0)) throw new Error('betas and own variances must be above nil');
  const order = shares.map((s, index) => ({ index, ratio: s.excess / s.beta, reward: (s.excess * s.beta) / s.own, load: (s.beta * s.beta) / s.own })).sort((a, b) => b.ratio - a.ratio);
  let [rewards, loads] = [0, 0];
  const ranked = order.map((r) => {
    rewards += r.reward;
    loads += r.load;
    return { ...r, ratio: tidy(r.ratio), reward: tidy(r.reward), load: tidy(r.load), cut: tidy((marketVariance * rewards) / (1 + marketVariance * loads)) };
  });
  const taken = ranked.filter((r) => r.ratio > r.cut).length;
  const cutOff = taken === 0 ? 0 : (ranked[taken - 1] as Ranked).cut;
  const z = shares.map((s) => Math.max(0, (s.beta / s.own) * (s.excess / s.beta - cutOff)));
  return { ranked, cutOff, taken, weights: z.map((x) => tidy(x / add(z))) };
}

/** Return that a factor model requires: the risk-free rate plus each sensitivity × the price of its factor. */
export const factorReturn = (riskFree: number, sensitivities: readonly number[], prices: readonly number[]): number =>
  tidy(riskFree + add(sensitivities.map((b, i) => b * at(prices, i))));
/** Return of a year: what was expected, plus each sensitivity × the surprise in its factor, plus the news of the firm itself. */
export const returnAfterSurprises = (expected: number, sensitivities: readonly number[], surprises: readonly number[], own = 0): number =>
  tidy(expected + add(sensitivities.map((b, i) => b * at(surprises, i))) + own);

/** A trade in several securities: what it costs today, and what it is worth in each state. Units below nil are sold short; `payoffs` has one row for each security. */
export function tradeInStates(units: readonly number[], prices: readonly number[], payoffs: readonly (readonly number[])[]): { cost: number; worth: number[] } {
  const states = payoffs[0] ?? [];
  return { cost: tidy(add(units.map((u, i) => u * at(prices, i)))), worth: states.map((_, s) => tidy(add(units.map((u, i) => u * at(payoffs[i] as readonly number[], s))))) };
}

export interface Spread { sensitivities: readonly [number, number]; ret: number }
/** Prices of two factors behind two well-spread, fairly priced portfolios. */
export function factorPrices(riskFree: number, a: Spread, b: Spread): [number, number] {
  const [a1, a2] = a.sensitivities;
  const [b1, b2] = b.sensitivities;
  const det = a1 * b2 - a2 * b1;
  if (Math.abs(det) < 1e-12) throw new Error('the two portfolios carry the factors in the same proportion');
  const [x, y] = [a.ret - riskFree, b.ret - riskFree];
  return [tidy((x * b2 - y * a2) / det), tidy((a1 * y - b1 * x) / det)];
}
