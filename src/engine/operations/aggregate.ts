/** Aggregate planning: output, stock and workforce over several periods, and what a plan costs beyond its regular cost. */

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Stock at the end of each period; a figure below nil is demand still owed. */
export function closingStocks(output: readonly number[], demand: readonly number[], opening = 0): number[] {
  let s = opening;
  return demand.map((d, i) => (s += (output[i] as number) - d));
}

/** The even output of a period that meets the whole demand and leaves the wanted stock at the end. */
export const levelRate = (demand: readonly number[], opening = 0, closing = 0): number => (sum(demand) + closing - opening) / demand.length;

/** The smallest opening stock with which no period ends short. */
export const openingNeeded = (output: readonly number[], demand: readonly number[]): number => Math.max(0, -Math.min(...closingStocks(output, demand)));

export interface Changes { up: number; down: number }
/** Units (or workers) by which a series rises and falls, starting from `before`. */
export function changes(series: readonly number[], before: number): Changes {
  let last = before;
  const out = { up: 0, down: 0 };
  for (const x of series) {
    if (x > last) out.up += x - last;
    else out.down += last - x;
    last = x;
  }
  return out;
}

export interface Rates {
  /** Cost of raising and of cutting output by one unit from one period to the next. */
  up: number;
  down: number;
  /** Cost of holding one unit in stock for a period, on the closing stock. */
  hold: number;
  /** Cost of owing one unit at the end of a period. */
  owe?: number;
}
export interface PlanCost { change: number; hold: number; owe: number; total: number }
/** What a plan costs beyond the regular cost of the goods, which is the same in every plan that makes the same number. */
export function planCost(output: readonly number[], demand: readonly number[], r: Rates, before: number, opening = 0): PlanCost {
  const c = changes(output, before);
  const stocks = closingStocks(output, demand, opening);
  const change = c.up * r.up + c.down * r.down;
  const hold = sum(stocks.map((s) => Math.max(0, s))) * r.hold;
  const owe = sum(stocks.map((s) => Math.max(0, -s))) * (r.owe ?? 0);
  return { change, hold, owe, total: change + hold + owe };
}

/** The even output each day of a plan whose periods differ in their number of working days. */
export const dailyRate = (demand: readonly number[], days: readonly number[], opening = 0): number => (sum(demand) - opening) / sum(days);
