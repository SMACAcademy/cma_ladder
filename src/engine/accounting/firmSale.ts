/**
 * Merger and sale of firms: what is paid for a business, the result for the old firm, goodwill or capital reserve in the
 * new books, and shares issued at a price. Amounts in rupees.
 */
const total = (xs: readonly number[]): number => xs.reduce((s, x) => s + x, 0);

/** Net assets method: agreed values of what is taken over, less the agreed values of the debts assumed. */
export const byNetAssets = (assets: readonly number[], liabilities: readonly number[]): number => total(assets) - total(liabilities);

export interface Payment {
  /** Number of shares or debentures; 1 for a sum of money. */
  number: number;
  /** Issue price of one, or the sum of money. */
  price: number;
}
/** Net payment method: everything that is given to the firm or its partners, at the price of issue. */
export const byPayments = (parts: readonly Payment[]): number => total(parts.map((p) => p.number * p.price));

/** Above 0: goodwill in the books of the buyer. Below 0: capital reserve. */
export const goodwillOrReserve = (consideration: number, netAssets: number): number => consideration - netAssets;

export interface ShareIssue {
  number: number;
  capital: number;
  premium: number;
}
/** Shares that settle an amount. The premium for each share is the issue price less the face value. */
export function sharesFor(amount: number, face: number, price: number): ShareIssue {
  const number = amount / price;
  return { number, capital: number * face, premium: number * (price - face) };
}

export interface FirmSale {
  /** Book values of the assets that go to the buyer or are sold by the firm (before provisions). */
  assets: number;
  provisions?: number;
  /** Book values of the outside debts. */
  liabilities: number;
  consideration: number;
  /** Money from assets that the buyer did not take, and values taken over by partners. */
  otherAssets?: number;
  /** Paid by the firm for debts that the buyer did not take. */
  debtsPaid?: number;
  /** Expenses borne by the firm. */
  expenses?: number;
}
/** Result of the sale for the partners: profit above 0, loss below 0. */
export const resultOfSale = (s: FirmSale): number =>
  s.consideration + (s.otherAssets ?? 0) + s.liabilities + (s.provisions ?? 0) - s.assets - (s.debtsPaid ?? 0) - (s.expenses ?? 0);

/** Goodwill of two firms credited in the old shares and written off in the new ones: the net effect on each partner. */
export const goodwillThroughCapitals = (raised: readonly number[], newRatio: readonly number[]): number[] =>
  raised.map((x, i) => x - (total(raised) * (newRatio[i] ?? 0)) / total(newRatio));

/**
 * Shares given in the profit ratio, and the rest of each claim in a second paper (debentures or preference shares), so that
 * nobody gives up a prior claim. `equity` is the largest amount that keeps every rest at 0 or above.
 */
export function keepOldPosition(claims: readonly number[], ratio: readonly number[]): { equity: number[]; rest: number[] } {
  const unit = Math.min(...claims.map((c, i) => c / (ratio[i] ?? 1)));
  const equity = ratio.map((x) => x * unit);
  return { equity, rest: claims.map((c, i) => c - (equity[i] ?? 0)) };
}
