/** Joint venture: the profit, its division in the agreed ratio, and what one co-venturer owes the other. */

/** `amount` divided in `ratio`. */
export function divide(amount: number, ratio: readonly number[]): number[] {
  const parts = ratio.reduce((a, b) => a + b, 0);
  return ratio.map((r) => (amount * r) / parts);
}

/** What one co-venturer did for the venture out of, or into, that person's own bank account or stock. */
export interface Dealings {
  /** Goods bought or supplied, and expenses paid. */
  paid: number;
  /** Sales and other money received. */
  received: number;
  /** Goods of the venture kept, at the agreed value. */
  takenOver?: number;
  /** Commission or salary allowed by the venture. */
  earned?: number;
}

export interface Settlement {
  profit: number;
  shares: number[];
  /** Due to each co-venturer; negative when that person has to pay. The balances add up to nothing. */
  balances: number[];
}

export function settle(all: readonly Dealings[], ratio: readonly number[]): Settlement {
  const put = (d: Dealings) => d.paid + (d.earned ?? 0);
  const took = (d: Dealings) => d.received + (d.takenOver ?? 0);
  const profit = all.reduce((sum, d) => sum + took(d) - put(d), 0);
  const shares = divide(profit, ratio);
  return { profit, shares, balances: all.map((d, i) => put(d) + (shares[i] ?? 0) - took(d)) };
}
