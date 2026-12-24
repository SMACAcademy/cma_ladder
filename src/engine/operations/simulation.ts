/**
 * Simulation with given random numbers. Chances are whole per cents that add up to 100. The numbers 00 to 99 are
 * shared out in the order of the values, beginning with 00: a value with a chance of 15% gets 15 of them.
 *
 * Pure functions. The random numbers always come from the caller, so a run can be repeated.
 */

export interface Range {
  from: number;
  to: number;
}

/** The range of two-digit numbers of each value. */
export function rangesOf(chances: readonly number[]): Range[] {
  if (chances.some((c) => !Number.isInteger(c) || c <= 0) || chances.reduce((a, c) => a + c, 0) !== 100) throw new RangeError(`chances must be whole per cents that add up to 100, got ${chances.join(', ')}`);
  let from = 0;
  return chances.map((c) => {
    const range = { from, to: from + c - 1 };
    from += c;
    return range;
  });
}

/** The value that each random number stands for. */
export function drawn(values: readonly number[], chances: readonly number[], numbers: readonly number[]): number[] {
  const ranges = rangesOf(chances);
  return numbers.map((n) => {
    const i = ranges.findIndex((r) => n >= r.from && n <= r.to);
    if (i < 0) throw new RangeError(`random number ${n} is not between 0 and 99`);
    return values[i] as number;
  });
}

/** The average in the long run. */
export const expectedValue = (values: readonly number[], chances: readonly number[]): number => values.reduce((a, v, i) => a + v * (chances[i] as number), 0) / 100;

// ---------------------------------------------------------------- goods that cannot be kept

export interface FreshDay {
  demand: number;
  sold: number;
  left: number;
  short: number;
  profit: number;
}
/** Each day the same quantity is bought; what is left is sold at the scrap price, and unmet demand is lost. */
export function freshRun(quantity: number, demand: readonly number[], money: { price: number; cost: number; scrap?: number; goodwill?: number }): FreshDay[] {
  return demand.map((d) => {
    const sold = Math.min(quantity, d);
    const [left, short] = [quantity - sold, d - sold];
    return { demand: d, sold, left, short, profit: sold * money.price - quantity * money.cost + left * (money.scrap ?? 0) - short * (money.goodwill ?? 0) };
  });
}

// ---------------------------------------------------------------- stock with a reorder level

export interface StockDay {
  received: number;
  open: number;
  demand: number;
  sold: number;
  short: number;
  close: number;
  /** An order is given this evening. */
  ordered: boolean;
}
export interface StockRule {
  start: number;
  /** An order is given in the evening if the stock is at or below this and no order is on its way. */
  level: number;
  quantity: number;
  /** Full days between the evening of the order and the morning of the delivery; 0 is the next morning. */
  lead: number;
}
export function stockRun(rule: StockRule, demand: readonly number[]): StockDay[] {
  let [stock, due] = [rule.start, -1];
  return demand.map((d, day) => {
    const received = due === day ? rule.quantity : 0;
    if (received > 0) due = -1;
    const open = stock + received;
    const sold = Math.min(open, d);
    stock = open - sold;
    const ordered = stock <= rule.level && due < 0;
    if (ordered) due = day + 1 + rule.lead;
    return { received, open, demand: d, sold, short: d - sold, close: stock, ordered };
  });
}
export const stockCost = (days: readonly StockDay[], cost: { keep: number; order: number; short: number }): number =>
  days.reduce((a, d) => a + d.close * cost.keep + (d.ordered ? cost.order : 0) + d.short * cost.short, 0);

// ---------------------------------------------------------------- a counter by the clock

export interface Visit {
  arrive: number;
  start: number;
  end: number;
  wait: number;
  /** Time for which the server had nothing to do before this visit. */
  idle: number;
}
/** One server, first come, first served. `gaps` are the minutes since the arrival before, the first since the opening. */
export function counterRun(gaps: readonly number[], services: readonly number[]): Visit[] {
  let [arrive, free] = [0, 0];
  return gaps.map((gap, i) => {
    arrive += gap;
    const start = Math.max(arrive, free);
    const idle = start - free;
    free = start + (services[i] as number);
    return { arrive, start, end: free, wait: start - arrive, idle };
  });
}

/** Balances at the end of each period. */
export function balances(open: number, receipts: readonly number[], payments: readonly number[]): number[] {
  let b = open;
  return receipts.map((r, i) => (b += r - (payments[i] as number)));
}
