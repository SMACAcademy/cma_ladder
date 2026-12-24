/** Figures of electricity companies: deposits of consumers, contributions released with depreciation, and the parts of a tariff based on cost. */

/** Security that a consumer deposits: units used in the billing cycle and the extra days, at the current tariff. */
export const securityDeposit = (load: { kw: number; loadFactor: number; days: number; tariff: number }): number => (load.kw * load.loadFactor * 24 * load.days * load.tariff) / 100;

/** Simple interest for a number of months. */
export const interestFor = (principal: number, rate: number, months: number): number => (principal * rate * months) / 1200;

/** The part of a contribution or grant that goes to income with the depreciation of the asset that it helped to buy. */
export const released = (contribution: number, cost: number, depreciation: number): number => (contribution * depreciation) / cost;

/** Equity and loan that count for the tariff: at most 30% equity, and what is above it is treated as a loan. */
export function tariffFunding(cost: number, equity: number, limit = 30): { equity: number; loan: number } {
  const counted = Math.min(equity, (cost * limit) / 100);
  return { equity: counted, loan: cost - counted };
}

/** Average of the balances at the start and the end of the year. */
export const average = (opening: number, change: number): number => opening + change / 2;

/** Return on the average equity of the year, of which 30% of the additional capital cost is a part. */
export const returnOnEquity = (opening: number, addedCost: number, rate: number): number => (average(opening, addedCost * 0.3) * rate) / 100;

/** Interest on the average loan. The loan grows by 70% of the additional capital cost and falls by the depreciation of the year. */
export function loanInterest(opening: number, addedCost: number, depreciation: number, rate: number): { closing: number; interest: number } {
  const change = addedCost * 0.7 - depreciation;
  return { closing: opening + change, interest: (average(opening, change) * rate) / 100 };
}

export interface Asset {
  cost: number;
  /** Rate a year in percent. Zero for land that is owned. */
  rate: number;
}
/** Depreciation of a year on cost, and the weighted average rate. Assets with a rate of zero (freehold land) are left out of the average. */
export function weightedDepreciation(assets: readonly Asset[]): { depreciation: number; cost: number; rate: number } {
  const used = assets.filter((a) => a.rate > 0);
  const cost = used.reduce((s, a) => s + a.cost, 0);
  const depreciation = used.reduce((s, a) => s + (a.cost * a.rate) / 100, 0);
  return { depreciation, cost, rate: (depreciation / cost) * 100 };
}
