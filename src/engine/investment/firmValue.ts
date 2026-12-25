/** A company valued by free cash flow and by multiples, and the price of a share around a rights or bonus issue. Rates are in per cent. */
const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

export interface FirmFlow { ebit: number; tax: number; depreciation: number; capex: number; workingCapital: number }
/** Cash left for all who finance the company: EBIT after tax + depreciation − new fixed assets − more working capital. */
export const flowToFirm = (x: FirmFlow): number => x.ebit * (1 - x.tax / 100) + x.depreciation - x.capex - x.workingCapital;

export interface EquityFlow { profit: number; depreciation: number; capex: number; workingCapital: number; borrowed: number; repaid: number }
/** Cash left for shareholders: profit after tax + depreciation − new fixed assets − more working capital + new loans − loans repaid. */
export const flowToEquity = (x: EquityFlow): number => x.profit + x.depreciation - x.capex - x.workingCapital + x.borrowed - x.repaid;

/** Value, one year before `next`, of flows that grow at one rate for ever. */
export function lastingValue(next: number, rate: number, growth: number): number {
  if (growth >= rate) throw new RangeError('growth must be below the rate');
  return next / ((rate - growth) / 100);
}
/** Flows and a value at the end of the last year, brought back to today. */
export const presentWorth = (flows: readonly number[], end: number, factors: readonly number[]): number =>
  total(flows.map((f, i) => f * (factors[i] as number))) + end * (factors[flows.length - 1] as number);
/** Value one year before next year's profit, if growth has to be paid for: profit × (1 − growth ÷ return on new capital) ÷ (rate − growth). */
export const valueByDrivers = (nextProfit: number, growth: number, onNew: number, rate: number): number => lastingValue(nextProfit * (1 - growth / onNew), rate, growth);

export interface Claims { debt: number; preference?: number; minority?: number; cash: number }
/** From the value of the business to that of the equity. */
export const equityFromFirm = (firm: number, c: Claims): number => firm - c.debt - (c.preference ?? 0) - (c.minority ?? 0) + c.cash;
export const firmFromEquity = (equity: number, c: Claims): number => equity + c.debt + (c.preference ?? 0) + (c.minority ?? 0) - c.cash;

/** Price ÷ next year's earnings that steady growth justifies. */
export const justifiedEarningsMultiple = (payout: number, required: number, growth: number): number => payout / 100 / ((required - growth) / 100);
/** Price ÷ book value that steady growth justifies, on next year's return on today's book value. */
export const justifiedBookMultiple = (onEquity: number, required: number, growth: number): number => (onEquity - growth) / (required - growth);
/** Price ÷ next year's sales that steady growth justifies. */
export const justifiedSalesMultiple = (margin: number, payout: number, required: number, growth: number): number => (margin / 100) * justifiedEarningsMultiple(payout, required, growth);

/** Mean with weights that need not add up to one. */
export const weightedMean = (values: readonly number[], weights: readonly number[]): number => total(values.map((v, i) => v * (weights[i] as number))) / total(weights);

/** Price after a rights issue of `fresh` shares for each `held`. A bonus issue has an issue price of nil. */
export const priceAfterRights = (price: number, held: number, fresh: number, issue: number): number => (price * held + issue * fresh) / (held + fresh);
/** Issue price that leads to a wanted price after the issue. */
export const issuePriceFor = (price: number, held: number, fresh: number, after: number): number => (after * (held + fresh) - price * held) / fresh;

export interface Holdings { assets: number; gain?: number; owed: number; preference?: number }
/** Assets at current value less debts and preference capital, for each equity share. */
export const netAssetValue = (h: Holdings, shares: number): number => (h.assets + (h.gain ?? 0) - h.owed - (h.preference ?? 0)) / shares;
/** Net asset value of a share on which `paid` has been paid: this amount and an equal part, for all shares, of the surplus over paid-up capital. */
export function partlyPaidValue(worth: number, classes: readonly { count: number; paid: number }[], paid: number): number {
  const capital = total(classes.map((c) => c.count * c.paid));
  return paid + (worth - capital) / total(classes.map((c) => c.count));
}
/** Price at which earnings (or a level dividend) for a share bring just the normal rate. */
export const yieldValue = (forEachShare: number, normal: number): number => forEachShare / (normal / 100);
/** Plain average of net asset value and yield value, often called the fair value of a share. */
export const averageOfTwoValues = (netAsset: number, byYield: number): number => (netAsset + byYield) / 2;
