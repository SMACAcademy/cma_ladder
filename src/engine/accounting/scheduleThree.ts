/**
 * Schedule III to the Companies Act, 2013: the running totals of the Statement of Profit and Loss, the totals of a
 * Balance Sheet, the current and non-current split, settlement of tax, and the limits on managerial remuneration.
 */

export interface ProfitAndLossLines {
  revenue: number;
  otherIncome?: number;
  materials?: number;
  purchases?: number;
  /** Opening less closing inventories of finished goods, work-in-progress and stock-in-trade: a rise in stock is negative. */
  change?: number;
  employees?: number;
  finance?: number;
  depreciation?: number;
  other?: number;
  /** A loss is positive and a gain negative. */
  exceptional?: number;
  extraordinary?: number;
  currentTax?: number;
  /** Short provision of earlier years is positive, an excess written back negative. */
  earlierTax?: number;
  /** A charge is positive, a credit negative. */
  deferredTax?: number;
}

export interface ProfitAndLoss {
  totalIncome: number;
  totalExpenses: number;
  beforeExceptional: number;
  beforeExtraordinary: number;
  beforeTax: number;
  tax: number;
  profit: number;
}

/** The sub-totals of Division I, Part II, for continuing operations. */
export function profitAndLoss(x: ProfitAndLossLines): ProfitAndLoss {
  const totalIncome = x.revenue + (x.otherIncome ?? 0);
  const totalExpenses = (x.materials ?? 0) + (x.purchases ?? 0) + (x.change ?? 0) + (x.employees ?? 0) + (x.finance ?? 0) + (x.depreciation ?? 0) + (x.other ?? 0);
  const beforeExceptional = totalIncome - totalExpenses;
  const beforeExtraordinary = beforeExceptional - (x.exceptional ?? 0);
  const beforeTax = beforeExtraordinary - (x.extraordinary ?? 0);
  const tax = (x.currentTax ?? 0) + (x.earlierTax ?? 0) + (x.deferredTax ?? 0);
  return { totalIncome, totalExpenses, beforeExceptional, beforeExtraordinary, beforeTax, tax, profit: beforeTax - tax };
}

/** An item of income or expense above this sum is shown separately: 1% of revenue from operations or ₹ 1,00,000, whichever is higher. */
export const separateItemLimit = (revenue: number): number => Math.max(revenue / 100, 1_00_000);

/** The assessment of an earlier year against the provision made for it and the tax already paid. */
export function settleTax(x: { provision: number; assessed: number; paid: number }): { short: number; payable: number } {
  return { short: x.assessed - x.provision, payable: x.assessed - x.paid };
}

/** Section 197: the most a public company may pay, as percentages of the net profits under section 198, without a special resolution. */
export function remunerationLimits(profit: number, managers: number): { managers: number; others: number; total: number } {
  const share = (rate: number) => (profit * rate) / 100;
  return { managers: managers === 0 ? 0 : share(managers === 1 ? 5 : 10), others: share(managers === 0 ? 3 : 1), total: share(11) };
}

/**
 * Net profit for managerial remuneration, worked back from profit after tax. Of the profit on a fixed asset, only the part up to its
 * original cost counts, and neither tax, directors' remuneration nor voluntary payments are deducted.
 */
export function section198Profit(x: { afterTax: number; tax: number; remuneration: number; voluntary?: number; aboveCost?: number }): number {
  return x.afterTax + x.tax + x.remuneration + (x.voluntary ?? 0) - (x.aboveCost ?? 0);
}

/** A commission reckoned on the profit that is left after charging it. */
export const commissionAfterItself = (profit: number, rate: number): number => (profit * rate) / (100 + rate);

export interface BalanceSheetLines {
  equity: readonly number[];
  applicationMoney?: number;
  nonCurrentLiabilities: readonly number[];
  currentLiabilities: readonly number[];
  nonCurrentAssets: readonly number[];
  currentAssets: readonly number[];
}

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

export function balanceSheet(x: BalanceSheetLines) {
  const [equity, nonCurrentLiabilities, currentLiabilities] = [add(x.equity), add(x.nonCurrentLiabilities), add(x.currentLiabilities)];
  const [nonCurrentAssets, currentAssets] = [add(x.nonCurrentAssets), add(x.currentAssets)];
  const liabilities = equity + (x.applicationMoney ?? 0) + nonCurrentLiabilities + currentLiabilities;
  const assets = nonCurrentAssets + currentAssets;
  return { equity, nonCurrentLiabilities, currentLiabilities, nonCurrentAssets, currentAssets, liabilities, assets, gap: assets - liabilities };
}

/**
 * Whether an operating item is current: it is realised or settled within the operating cycle, or within twelve months of the
 * reporting date. A cycle that cannot be identified counts as twelve months.
 */
export const isCurrent = (months: number, cycle = 12): boolean => months <= Math.max(cycle, 12);

/** A loan repaid in equal instalments: what falls due within twelve months, and the rest. */
export function loanSplit(balance: number, dueWithinYear: number): { current: number; nonCurrent: number } {
  const current = Math.min(balance, dueWithinYear);
  return { current, nonCurrent: balance - current };
}

/** Reserves and surplus after the year's appropriations; a debit balance comes out negative. */
export const closingSurplus = (x: { opening: number; profit: number; toReserves?: number; dividends?: number }): number =>
  x.opening + x.profit - (x.toReserves ?? 0) - (x.dividends ?? 0);
