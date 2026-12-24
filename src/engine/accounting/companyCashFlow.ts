/**
 * Cash flow statement of a company worked out from two balance sheets (A76, A77): the statement by both methods, and the missing
 * figure of a ledger account. Receipts are positive and payments negative.
 */
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

export interface CashFlowLines {
  profitBeforeTax: number;
  /** Charges that used no operating cash, positive; gains and incomes that belong to other groups, negative. */
  adjustments: readonly number[];
  /** Falls in operating current assets and rises in operating current liabilities, positive. */
  workingCapital: readonly number[];
  taxPaid: number;
  investing: readonly number[];
  financing: readonly number[];
  opening: number;
  /** The effect of new exchange rates on cash held in foreign currency. */
  exchange?: number;
}

export function companyCashFlow(x: CashFlowLines) {
  const operatingProfit = x.profitBeforeTax + add(x.adjustments);
  const generated = operatingProfit + add(x.workingCapital);
  const operating = generated - x.taxPaid;
  const investing = add(x.investing);
  const financing = add(x.financing);
  const net = operating + investing + financing;
  return { operatingProfit, generated, operating, investing, financing, net, closing: x.opening + net + (x.exchange ?? 0) };
}

/** Operating cash by the direct method. */
export const directOperating = (x: { receipts: readonly number[]; payments: readonly number[]; taxPaid: number }): number => add(x.receipts) - add(x.payments) - x.taxPaid;

/** The missing figure of an account: what came in, when the balances and all that went out are known. */
export const cameIn = (x: { open: number; close: number; out?: readonly number[]; otherIn?: readonly number[] }): number => x.close + add(x.out ?? []) - x.open - add(x.otherIn ?? []);
/** The missing figure of an account: what went out. */
export const wentOut = (x: { open: number; close: number; in?: readonly number[]; otherOut?: readonly number[] }): number => x.open + add(x.in ?? []) - x.close - add(x.otherOut ?? []);

/** Profit before tax rebuilt from Surplus: the rise in it, plus everything that was taken out of it, less what was put in otherwise. */
export const profitBeforeTax = (x: { open: number; close: number; appropriations: readonly number[]; tax: number }): number => x.close - x.open + add(x.appropriations) + x.tax;
