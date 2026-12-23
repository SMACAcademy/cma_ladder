/**
 * Budget arithmetic: cost allowances at any level of activity, control ratios, units to make and to
 * buy, money collected over later months and the month by month cash balance.
 *
 *   allowance = fixed cost + variable cost per unit x units
 *   to make   = units to sell + closing stock - opening stock
 *   to buy    = units needed + closing stock - opening stock
 *
 * Pure functions on exact figures; the caller rounds.
 */

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}

function amount(name: string, n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${name} must be a finite amount of zero or more, got ${n}`);
  return n;
}

// ---------------------------------------------------------------- flexible budgets

export interface CostLine {
  /** Fixed for the period. */
  fixed: number;
  /** For each unit of activity (a unit, an hour or one per cent of capacity). */
  variable: number;
}

/** What a cost may come to at a level of activity. */
export const allowance = (line: CostLine, activity: number): number => amount('fixed cost', line.fixed) + amount('variable cost', line.variable) * amount('activity', activity);

/** Split a semi-variable cost from its totals at two levels of activity. */
export function splitCost(a: { activity: number; cost: number }, b: { activity: number; cost: number }): CostLine {
  if (a.activity === b.activity) throw new RangeError('the two levels of activity must differ');
  const variable = (b.cost - a.cost) / (b.activity - a.activity);
  return { variable: amount('variable cost', variable), fixed: amount('fixed cost', a.cost - variable * a.activity) };
}

/** A cost given at one level, with the share of it (in per cent) that is fixed. */
export const splitByShare = (cost: number, activity: number, fixedPercent: number): CostLine => ({
  fixed: (amount('cost', cost) * fixedPercent) / 100,
  variable: (cost * (100 - fixedPercent)) / 100 / above('activity', activity),
});

export interface Hours {
  budgeted: number;
  worked: number;
  /** Standard hours of the output achieved. */
  standard: number;
}

/** Control ratios in per cent. Activity = capacity x efficiency / 100. */
export const controlRatios = (h: Hours): { activity: number; capacity: number; efficiency: number } => ({
  activity: (100 * h.standard) / above('budgeted hours', h.budgeted),
  capacity: (100 * h.worked) / h.budgeted,
  efficiency: (100 * h.standard) / above('hours worked', h.worked),
});

// ---------------------------------------------------------------- functional budgets

/** Units to make for the sales, or to buy for the use, of a period. */
export const toSupply = (needed: number, opening: number, closing: number): number => amount('units to make or buy', amount('units needed', needed) + amount('closing stock', closing) - amount('opening stock', opening));

/**
 * Units to make in each period when the closing stock is a percentage of the next period's sales.
 * `sales` runs one period beyond the last one budgeted. The opening stock follows the same rule unless it is given.
 */
export function productionPlan(sales: readonly number[], closingPercent: number, opening = ((sales[0] ?? 0) * closingPercent) / 100): number[] {
  let stock = opening;
  return sales.slice(0, -1).map((s, i) => {
    const closing = ((sales[i + 1] as number) * closingPercent) / 100;
    const made = toSupply(s, stock, closing);
    stock = closing;
    return made;
  });
}

/** Input to start with so that `good` units are left after a loss of `lossPercent` of the input. */
export const inputFor = (good: number, lossPercent: number): number => (amount('good units', good) * 100) / above('share left after the loss', 100 - lossPercent);

// ---------------------------------------------------------------- cash budgets

/** Cash of each period from amounts billed earlier: `shares[k]` per cent is received (or paid) k periods after the billing. Periods before the first are not in the list. */
export const spread = (billed: readonly number[], shares: readonly number[]): number[] =>
  billed.map((_, i) => shares.reduce((sum, share, k) => sum + (i - k >= 0 ? ((billed[i - k] as number) * share) / 100 : 0), 0));

/** Closing cash of each period, starting from the opening balance. A figure below zero is a shortfall. */
export function cashBalances(opening: number, periods: readonly { receipts: number; payments: number }[]): number[] {
  let balance = opening;
  return periods.map((p) => (balance += amount('receipts', p.receipts) - amount('payments', p.payments)));
}
