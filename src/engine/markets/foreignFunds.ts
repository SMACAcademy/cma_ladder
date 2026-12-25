/** Money raised abroad: the cost of a foreign loan in home currency, the average life of a loan, and an issue of depository receipts. */
import { internalRate } from '../finance/investment';

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** A loan in foreign currency: `received` at once (after fees) and `paid` at the end of each year; `rates` holds the exchange rate today and at the end of each year. */
export interface ForeignLoan { received: number; paid: readonly number[]; rates: readonly number[] }
/** What the loan brings and costs in home currency, year by year. */
export const homeFlows = (l: ForeignLoan): { received: number; paid: number[] } => ({ received: l.received * (l.rates[0] as number), paid: l.paid.map((x, i) => x * (l.rates[i + 1] as number)) });
/** All-in cost in home currency, percent a year. Null if less is paid back than was received. */
export function allInCost(l: ForeignLoan): number | null {
  const h = homeFlows(l);
  return internalRate(h.received, h.paid);
}

/** Interest on the balance and equal parts of the debt at the end of each year. */
export const evenRepayment = (loan: number, ratePct: number, years: number): number[] =>
  Array.from({ length: years }, (_, i) => loan / years + (loan * (1 - i / years) * ratePct) / 100);

/** Average life in years of repayments made at the end of each year. */
export const averageLife = (repayments: readonly number[]): number => sum(repayments.map((x, i) => x * (i + 1))) / sum(repayments);

/** Rate of exchange after one year at which a foreign loan costs the same as one at home. */
export const breakEvenRate = (spot: number, homePct: number, foreignPct: number): number => (spot * (100 + homePct)) / (100 + foreignPct);

export interface ReceiptIssue { net: number; costPct: number; share: number; discountPct: number; sharesEach: number; spot: number }
/** Sum to be raised, price of one receipt, and number of receipts and shares. Money in foreign currency, the share in home currency. */
export function receiptIssue(i: ReceiptIssue): { gross: number; price: number; receipts: number; shares: number } {
  const gross = (i.net * 100) / (100 - i.costPct);
  const price = (i.share * (1 - i.discountPct / 100) * i.sharesEach) / i.spot;
  return { gross, price, receipts: gross / price, shares: (gross / price) * i.sharesEach };
}
/** Cost of new shares: next dividend on what the company keeps for a share, and growth. */
export const newShareCost = (nextDividend: number, issuePrice: number, costPct: number, growthPct: number): number => (nextDividend / (issuePrice * (1 - costPct / 100))) * 100 + growthPct;
