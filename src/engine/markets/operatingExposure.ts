/**
 * Operating exposure: what a lasting move of the exchange rate does to sales, costs and profit. Rates are rupees for one
 * unit of foreign money. Results come back unrounded.
 */
/** Real change of the foreign currency in per cent: the move of the rate, corrected for the rise of prices on both sides. */
export const realChange = (before: number, after: number, homePct: number, abroadPct: number): number =>
  ((after / before) * ((1 + abroadPct / 100) / (1 + homePct / 100)) - 1) * 100;

export interface Trade {
  units: number;
  /** Price of a unit in foreign money and in rupees; one of them is nil unless the firm sells in both. */
  priceAbroad: number;
  priceHome: number;
  /** Cost of a unit in foreign money and in rupees. */
  costAbroad: number;
  costHome: number;
  /** Fixed costs of a year in rupees. */
  fixed: number;
}
export const profitAt = (t: Trade, rate: number): number => t.units * ((t.priceAbroad - t.costAbroad) * rate + t.priceHome - t.costHome) - t.fixed;
/** Foreign money that a year brings in on balance: the profit moves by this many rupees when the rate moves by one rupee. */
export const slopeOf = (t: Trade): number => t.units * (t.priceAbroad - t.costAbroad);
/** Exposure in foreign money from two results: change of the profit for each rupee of the rate. */
export const slopeBetween = (profit0: number, profit1: number, rate0: number, rate1: number): number => (profit1 - profit0) / (rate1 - rate0);
/** Price in foreign money that keeps the rupee price of a unit. */
export const priceToKeep = (price: number, before: number, after: number): number => (price * before) / after;
