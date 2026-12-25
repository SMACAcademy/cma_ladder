/**
 * Translation of the balance sheet of a company abroad: which items take the closing rate under each of four methods, the
 * net sum that is exposed, and the gain or loss when the rate has moved. Rates are rupees for one unit of foreign money.
 */
export type Method = 'closing' | 'nonCurrent' | 'monetary' | 'temporal';
export const METHODS: readonly Method[] = ['closing', 'nonCurrent', 'monetary', 'temporal'];
export type Item = 'cash' | 'debtors' | 'stock' | 'plant' | 'payables' | 'loan';
export const ASSETS: readonly Item[] = ['cash', 'debtors', 'stock', 'plant'];
export const DEBTS: readonly Item[] = ['payables', 'loan'];
/** Sums in foreign money. What the owners have put in is the rest: assets less debts. */
export type Sheet = Readonly<Record<Item, number>>;

/** True if the item takes the closing rate. `stockAtMarket`: the stock is carried at a market price of today and not at cost. */
export function atClosing(method: Method, item: Item, stockAtMarket = false): boolean {
  if (method === 'closing') return true;
  if (method === 'nonCurrent') return item !== 'plant' && item !== 'loan';
  if (item === 'plant') return false;
  if (item === 'stock') return method === 'temporal' && stockAtMarket;
  return true;
}

const total = (sheet: Sheet, items: readonly Item[], of: (i: Item) => number): number => items.reduce((s, i) => s + sheet[i] * of(i), 0);
/** Assets less debts that take the closing rate, in foreign money. Below nil, more debts than assets are exposed. */
export function exposed(sheet: Sheet, method: Method, stockAtMarket = false): number {
  const one = (i: Item) => (atClosing(method, i, stockAtMarket) ? 1 : 0);
  return total(sheet, ASSETS, one) - total(sheet, DEBTS, one);
}

export interface Translated {
  rates: Record<Item, number>;
  assets: number;
  debts: number;
  /** Equity at the old rate. */
  equity: number;
  /** What is left to make both sides agree: above nil a gain. */
  difference: number;
}
/** All items came in at `old`; the closing rate is `now`. */
export function translated(sheet: Sheet, method: Method, old: number, now: number, stockAtMarket = false): Translated {
  const of = (i: Item) => (atClosing(method, i, stockAtMarket) ? now : old);
  const [assets, debts] = [total(sheet, ASSETS, of), total(sheet, DEBTS, of)];
  const equity = (total(sheet, ASSETS, () => 1) - total(sheet, DEBTS, () => 1)) * old;
  return { rates: Object.fromEntries([...ASSETS, ...DEBTS].map((i) => [i, of(i)])) as Record<Item, number>, assets, debts, equity, difference: assets - debts - equity };
}

/** Closing rate method over a year: opening net assets at the opening rate, profit at the average rate, closing net assets at the closing rate. */
export const reserveOfYear = (p: { opening: number; profit: number; open: number; average: number; close: number }): number =>
  (p.opening + p.profit) * p.close - p.opening * p.open - p.profit * p.average;
