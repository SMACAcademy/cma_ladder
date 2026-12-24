/** Figures that final accounts need beside plain additions: commission on profit, and profit inside a stock. */

/**
 * A commission of `percent` on the net profit. `profit` is the profit before the commission is charged. 'before' takes
 * the percentage of that profit; 'after' takes it of the profit that is left once the commission has been charged.
 */
export function commissionOn(profit: number, percent: number, basis: 'before' | 'after'): number {
  if (percent < 0) throw new RangeError('percent must not be negative');
  if (profit <= 0) return 0;
  return basis === 'before' ? (profit * percent) / 100 : (profit * percent) / (100 + percent);
}

/** The factory's profit inside a stock valued at the transfer price, when goods are transferred at cost plus `percentOnCost`. */
export function profitInStock(stockAtTransferPrice: number, percentOnCost: number): number {
  if (percentOnCost < 0) throw new RangeError('percentOnCost must not be negative');
  return (stockAtTransferPrice * percentOnCost) / (100 + percentOnCost);
}
