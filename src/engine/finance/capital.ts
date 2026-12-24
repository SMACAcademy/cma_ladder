/**
 * Cost of capital, leverage, capital structure and dividends. Rates, betas apart, are percentages; money and shares are
 * plain numbers; results come back unrounded. Factors, where a function takes them, are those the question prints.
 */

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const afterTax = (x: number, taxPct: number): number => (x * (100 - taxPct)) / 100;

// ---------------------------------------------------------------- cost of each source

/** Cost of money that is never repaid: the yearly payment over what the company gets for it. */
export const perpetualCost = (yearly: number, proceeds: number): number => (yearly / proceeds) * 100;

/** Short formula for money that is repaid: (yearly payment + yearly share of the gap) ÷ average of redemption value and proceeds. */
export const redeemableCost = (yearly: number, redemption: number, proceeds: number, years: number): number =>
  ((yearly + (redemption - proceeds) / years) / ((redemption + proceeds) / 2)) * 100;

/** Interest after tax, for the yearly payment of debt. */
export const interestAfterTax = (interest: number, taxPct: number): number => afterTax(interest, taxPct);

/** The same short formula when the gap, too, is allowed for tax in equal yearly parts. */
export const redeemableCostGapAllowed = (interest: number, redemption: number, proceeds: number, years: number, taxPct: number): number =>
  afterTax(redeemableCost(interest, redemption, proceeds, years), taxPct);

/** Next dividend over price (net of issue costs for new shares), plus growth. */
export const growthCost = (nextDividend: number, price: number, growthPct: number): number => (nextDividend / price) * 100 + growthPct;

/** Growth from ploughing back a share of earnings at a steady return. */
export const retentionGrowth = (retainedPct: number, returnPct: number): number => (retainedPct * returnPct) / 100;

/** Capital asset pricing model. */
export const capmCost = (riskFree: number, beta: number, market: number): number => riskFree + beta * (market - riskFree);

/** Cost of retained earnings after the tax and the brokerage that shareholders would bear on a dividend put to work elsewhere. */
export const retainedCost = (equityCost: number, holdersTaxPct: number, brokeragePct: number): number => afterTax(afterTax(equityCost, holdersTaxPct), brokeragePct);

// ---------------------------------------------------------------- averages

export interface Source {
  amount: number;
  cost: number;
}
/** Weighted average cost of capital. */
export const averageCost = (sources: readonly Source[]): number => sum(sources.map((s) => s.amount * s.cost)) / sum(sources.map((s) => s.amount));

/** New finance in all at which a source runs out of its cheaper money. */
export const breakPoint = (cheaper: number, sharePct: number): number => (cheaper * 100) / sharePct;

// ---------------------------------------------------------------- leverage

/** Contribution over profit before interest and tax. */
export const operatingLeverage = (contribution: number, fixed: number): number => contribution / (contribution - fixed);

/** Preference dividend raised to the profit before tax that pays for it. */
export const grossedUp = (preference: number, taxPct: number): number => (preference * 100) / (100 - taxPct);

/** EBIT at which nothing is left for equity shares, and nothing is short. */
export const financialBreakEven = (interest: number, preference: number, taxPct: number): number => interest + grossedUp(preference, taxPct);

export const financialLeverage = (ebit: number, interest: number, preference = 0, taxPct = 0): number => ebit / (ebit - financialBreakEven(interest, preference, taxPct));

export interface Plan {
  interest: number;
  preference: number;
  shares: number;
}
export const earningsPerShare = (ebit: number, p: Plan, taxPct: number): number => (afterTax(ebit - p.interest, taxPct) - p.preference) / p.shares;

/** EBIT at which two plans with unequal numbers of shares give the same earnings per share. */
export function indifferenceEbit(a: Plan, b: Plan, taxPct: number): number {
  const [fa, fb] = [financialBreakEven(a.interest, a.preference, taxPct), financialBreakEven(b.interest, b.preference, taxPct)];
  return (b.shares * fa - a.shares * fb) / (b.shares - a.shares);
}

// ---------------------------------------------------------------- capital structure

/** Modigliani and Miller with corporate tax: value with debt is the all-equity value plus tax rate × debt. */
export const valueWithDebt = (allEquityValue: number, debt: number, taxPct: number): number => allEquityValue + (debt * taxPct) / 100;

/** Cost of equity with debt; `taxPct` nil gives the case without tax. */
export const leveredEquityCost = (allEquityCost: number, debtCost: number, debt: number, equity: number, taxPct = 0): number =>
  allEquityCost + ((allEquityCost - debtCost) * debt * (100 - taxPct)) / 100 / equity;

// ---------------------------------------------------------------- dividends

/** Walter: (dividend + r ÷ k × retained earnings) ÷ k. */
export const walterPrice = (earnings: number, dividend: number, returnPct: number, costPct: number): number =>
  (dividend + (returnPct / costPct) * (earnings - dividend)) / (costPct / 100);

/** Gordon: earnings × (1 − b) ÷ (k − b × r). Only for k above growth. */
export const gordonPrice = (earnings: number, retainedPct: number, returnPct: number, costPct: number): number =>
  afterTax(earnings, retainedPct) / ((costPct - retentionGrowth(retainedPct, returnPct)) / 100);

/** MM: price at the end of the year when `dividend` is paid then. */
export const mmClosingPrice = (price: number, costPct: number, dividend: number): number => price * (1 + costPct / 100) - dividend;

/** MM: money to raise by new shares at the end of the year. */
export const mmNewMoney = (investment: number, profit: number, dividend: number, shares: number): number => investment - (profit - dividend * shares);

/** Lintner: this year's dividend moves part of the way from last year's to the target. */
export const lintnerDividend = (last: number, earnings: number, targetPct: number, speed: number): number => last + speed * ((earnings * targetPct) / 100 - last);
