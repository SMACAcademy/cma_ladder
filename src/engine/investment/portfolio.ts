/**
 * Portfolios of any number of securities: the covariance matrix, least risk, equal spreads, the split between market and
 * own risk, the best risky mixture beside a risk-free security, and utility figures.
 *
 * Returns and standard deviations are in percent (12 means 12%), so variances and covariances are in percent squared.
 * Weights are parts of one (0.4 for 40%); a weight below nil is a short sale.
 */
import { roundTo } from '../math/round';

export type Matrix = readonly (readonly number[])[];

const at = (xs: readonly number[], i: number): number => xs[i] as number;
const row = (m: Matrix, i: number): readonly number[] => m[i] as readonly number[];
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** Clears the noise of decimals. */
const tidy = (x: number): number => roundTo(x, 9);
const dot = (xs: readonly number[], ys: readonly number[]): number => sum(xs.map((x, i) => x * at(ys, i)));

// ---------------------------------------------------------------- the matrix

/** Covariances from standard deviations and a matrix of correlations. */
export const covarianceMatrix = (sds: readonly number[], correlations: Matrix): number[][] =>
  sds.map((a, i) => sds.map((b, j) => (i === j ? tidy(a * a) : tidy(a * b * at(row(correlations, i), j)))));
/** A symmetric matrix of correlations from the pairs above the diagonal: for three securities 1-2, 1-3, 2-3. */
export function correlationMatrix(n: number, pairs: readonly number[]): number[][] {
  const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_v, j) => (i === j ? 1 : 0)));
  let k = 0;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const r = at(pairs, k++);
      (m[i] as number[])[j] = r;
      (m[j] as number[])[i] = r;
    }
  return m;
}
export const portfolioReturn = (weights: readonly number[], returns: readonly number[]): number => tidy(dot(weights, returns));
/** Covariance of each security with the portfolio. */
export const covarianceWithPortfolio = (weights: readonly number[], m: Matrix): number[] => m.map((r) => tidy(dot(r, weights)));
export const portfolioVariance = (weights: readonly number[], m: Matrix): number => tidy(dot(weights, covarianceWithPortfolio(weights, m)));
export const portfolioRisk = (weights: readonly number[], m: Matrix): number => Math.sqrt(Math.max(0, portfolioVariance(weights, m)));
/** What each security adds to the variance: weight × covariance with the portfolio. The parts add up to the variance. */
export const partsOfVariance = (weights: readonly number[], m: Matrix): number[] => covarianceWithPortfolio(weights, m).map((c, i) => tidy(c * at(weights, i)));
/** Can these correlations hold together? No mixture may have a variance below nil. */
export function possible(m: Matrix): boolean {
  // Elimination by rows: every pivot of a matrix that can occur is at or above nil.
  const a = m.map((r) => [...r]);
  for (let k = 0; k < a.length; k++) {
    const pivot = at(a[k] as number[], k);
    if (pivot < 1e-9) return false;
    for (let i = k + 1; i < a.length; i++) {
      const f = at(a[i] as number[], k) / pivot;
      a[i] = (a[i] as number[]).map((x, j) => x - f * at(a[k] as number[], j));
    }
  }
  return true;
}

// ---------------------------------------------------------------- least risk and the best mixture

/** Solves m × x = b by elimination. */
export function solve(m: Matrix, b: readonly number[]): number[] {
  const n = b.length;
  const a = m.map((r, i) => [...r, at(b, i)]);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(at(a[i] as number[], k)) > Math.abs(at(a[p] as number[], k))) p = i;
    [a[k], a[p]] = [a[p] as number[], a[k] as number[]];
    if (Math.abs(at(a[k] as number[], k)) < 1e-9) throw new Error('the matrix has no single solution');
    for (let i = 0; i < n; i++) {
      if (i === k) continue;
      const f = at(a[i] as number[], k) / at(a[k] as number[], k);
      a[i] = (a[i] as number[]).map((x, j) => x - f * at(a[k] as number[], j));
    }
  }
  return a.map((r, i) => at(r, n) / at(r, i));
}
const toOne = (xs: readonly number[]): number[] => xs.map((x) => tidy(x / sum(xs)));
/** Weights with the least risk of all when short sales are allowed: every security then has the same covariance with the portfolio. */
export const leastRiskWeights = (m: Matrix): number[] => toOne(solve(m, m.map(() => 1)));
/** Weights of the risky mixture with the highest excess return for each point of risk, short sales allowed. */
export const bestRiskyWeights = (returns: readonly number[], riskFree: number, m: Matrix): number[] => toOne(solve(m, returns.map((r) => r - riskFree)));

// ---------------------------------------------------------------- equal weights

/** Variance with 1/n in each security: average variance ÷ n, plus average covariance × (1 − 1/n). */
export const equalSpreadVariance = (n: number, averageVariance: number, averageCovariance: number): number => tidy(averageVariance / n + averageCovariance * (1 - 1 / n));
/** Fewest equal holdings that bring the variance to `target` or below; null if even endless spreading does not. */
export function holdingsNeeded(target: number, averageVariance: number, averageCovariance: number): number | null {
  if (target >= averageVariance) return 1;
  if (target <= averageCovariance) return null;
  return Math.ceil(roundTo((averageVariance - averageCovariance) / (target - averageCovariance), 9));
}
/** Figures to be estimated for n securities: returns, variances and covariances. */
export const estimatesNeeded = (n: number): { returns: number; variances: number; covariances: number; all: number } => {
  const covariances = (n * (n - 1)) / 2;
  return { returns: n, variances: n, covariances, all: 2 * n + covariances };
};

// ---------------------------------------------------------------- market risk and own risk

export interface Split {
  beta: number;
  market: number;
  own: number;
  total: number;
}
/** Splits the variance of a portfolio whose own risks have nothing to do with one another. `ownRisks` are standard deviations. */
export function splitByBeta(weights: readonly number[], betas: readonly number[], ownRisks: readonly number[], marketRisk: number): Split {
  const beta = tidy(dot(weights, betas));
  const market = tidy((beta * marketRisk) ** 2);
  const own = tidy(sum(weights.map((w, i) => (w * at(ownRisks, i)) ** 2)));
  return { beta, market, own, total: tidy(market + own) };
}

// ---------------------------------------------------------------- lending, borrowing and utility

/** Excess return for each point of standard deviation: the slope of the line from the risk-free rate. */
export const slope = (expected: number, riskFree: number, risk: number): number => (expected - riskFree) / risk;
/** Return on own money with the part `share` of it in a risky fund; above 1 the rest is borrowed at `borrowing`. */
export const geared = (share: number, fund: number, lending: number, borrowing = lending): number => tidy(share * fund + (1 - share) * (share > 1 ? borrowing : lending));
/** Expected return less variance ÷ tolerance: the sure return that is worth as much to this investor. */
export const utility = (expected: number, variance: number, tolerance: number): number => tidy(expected - variance / tolerance);
/** Part of the money in a risky fund that gives the highest utility beside a risk-free rate. */
export const bestShare = (expected: number, riskFree: number, variance: number, tolerance: number): number => tidy((tolerance * (expected - riskFree)) / (2 * variance));
