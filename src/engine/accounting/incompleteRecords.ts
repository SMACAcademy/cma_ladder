/** Figures found from incomplete records: a profit by comparing capitals, and cost and selling price joined by a rate of gross profit. */

export interface CapitalYear {
  opening: number;
  closing: number;
  drawings: number;
  /** Capital brought in during the year. */
  fresh: number;
}

/** The profit (or, if negative, the loss) of a period, found by comparing the capitals at both ends. */
export const profitByComparison = (y: CapitalYear): number => y.closing + y.drawings - y.fresh - y.opening;

/** Which figure the rate of gross profit is a percentage of. */
export type RateOn = 'cost' | 'sales';

/** The cost of goods sold for `sales`. */
export function costOfSales(sales: number, percent: number, on: RateOn): number {
  if (percent < 0 || (on === 'sales' && percent >= 100)) throw new RangeError('percent is out of range');
  return on === 'cost' ? (sales * 100) / (100 + percent) : (sales * (100 - percent)) / 100;
}

/** The sales that goods of this `cost` bring in. */
export function salesFromCost(cost: number, percent: number, on: RateOn): number {
  if (percent < 0 || (on === 'sales' && percent >= 100)) throw new RangeError('percent is out of range');
  return on === 'cost' ? (cost * (100 + percent)) / 100 : (cost * 100) / (100 - percent);
}
