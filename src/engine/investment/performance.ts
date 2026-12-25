/**
 * Measures of performance: ratios on total risk, market risk, falls and tracking error, the lead at the risk of the
 * market, and the split of an extra return. Rates are in per cent (12 means 12%).
 */
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Standard deviation of a sample (divisor n − 1), or of a whole population. */
export function spread(xs: readonly number[], sample = true): number {
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - (sample ? 1 : 0)));
}
/** Extra return over the risk-free rate for each point of total risk. */
export const sharpe = (r: number, free: number, sd: number): number => (r - free) / sd;
/** Extra return for each unit of beta, in points. */
export const treynor = (r: number, free: number, beta: number): number => (r - free) / beta;
/** Return above the one that the capital asset pricing model asks for this beta. */
export const jensen = (r: number, free: number, beta: number, market: number): number => r - (free + beta * (market - free));
/** Return of the fund after it has been mixed with bills (or a loan) to the risk of the market. */
export const mSquared = (r: number, free: number, sd: number, sdMarket: number): number => free + sharpe(r, free, sd) * sdMarket;
/** Root of the mean square of the shortfalls below a target. Periods above it count as nil. */
export const downside = (returns: readonly number[], target: number): number =>
  Math.sqrt(returns.reduce((s, r) => s + Math.min(0, r - target) ** 2, 0) / returns.length);
export const sortino = (returns: readonly number[], target: number): number => (mean(returns) - target) / downside(returns, target);
/** Average lead over the benchmark for each point of tracking error. */
export const informationRatio = (leads: readonly number[]): number => mean(leads) / spread(leads);
/** Years until an average lead lies `sure` standard errors above nil. */
export const yearsOfProof = (lead: number, trackingError: number, sure = 2): number => ((sure * trackingError) / lead) ** 2;
/** Own risk that the market does not explain. */
export const ownRisk = (sd: number, beta: number, sdMarket: number): number => Math.sqrt(sd ** 2 - (beta * sdMarket) ** 2);

export interface Split {
  /** Pay for market risk: beta × market premium. */
  market: number;
  /** Extra pay asked because the fund is not fully spread. */
  spread: number;
  /** What is left for the choice of shares, after pay for all risk. */
  net: number;
}
/** The extra return over the risk-free rate in three parts. Spread and net together are Jensen's alpha. */
export function split(f: { r: number; free: number; beta: number; sd: number; market: number; sdMarket: number }): Split {
  const premium = f.market - f.free;
  const forMarket = f.beta * premium;
  const forSpread = (f.sd / f.sdMarket - f.beta) * premium;
  return { market: forMarket, spread: forSpread, net: f.r - f.free - forMarket - forSpread };
}
/** Gain on the average money at work in a year; a payment after `months` months works for the rest of the year. */
export const averageMoneyReturn = (first: number, flow: number, months: number, last: number): number =>
  ((last - first - flow) / (first + (flow * (12 - months)) / 12)) * 100;
