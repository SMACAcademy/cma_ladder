/**
 * Overhead and sales variances. A favourable variance is above zero, an adverse one below.
 *
 * Variable overheads, absorbed on hours worked at a rate R:
 *   cost = SH x R - actual     expenditure = AH x R - actual     efficiency = (SH - AH) x R
 * Fixed overheads, absorbed on standard hours (SH) at R = budget / budgeted hours (BH). PH is the budgeted hours of
 * the days really worked, so PH differs from BH only when the days differ:
 *   cost = SH x R - actual     expenditure = budget - actual     volume = SH x R - budget
 *   efficiency = (SH - AH) x R     capacity = (AH - PH) x R      calendar = (PH - BH) x R
 * Sales, by value (rates are selling prices) or by margin (budgeted price less standard cost):
 *   price = AQ x (AP - BP)     volume = (AQ - BQ) x rate     mix = (AQ - RQ) x rate     quantity = (RQ - BQ) x rate
 *   RQ is the actual total number of units in the budgeted mix.
 *
 * Pure functions on exact figures; the caller rounds.
 */

function check(o: object): void {
  for (const [name, n] of Object.entries(o)) if (typeof n === 'number' && (!Number.isFinite(n) || n < 0)) throw new RangeError(`${name} must be zero or more, got ${n}`);
}

export interface VariableOverhead {
  rate: number;
  /** Standard hours for the output achieved. */
  standardHours: number;
  hoursWorked: number;
  actual: number;
}

export function variableOverhead(o: VariableOverhead) {
  check(o);
  return {
    cost: o.standardHours * o.rate - o.actual,
    expenditure: o.hoursWorked * o.rate - o.actual,
    efficiency: (o.standardHours - o.hoursWorked) * o.rate,
  };
}

export interface FixedOverhead extends VariableOverhead {
  budgetedHours: number;
  /** Budgeted hours of the days really worked; the budgeted hours when left out. */
  possibleHours?: number;
}

export function fixedOverhead(o: FixedOverhead) {
  check(o);
  const possible = o.possibleHours ?? o.budgetedHours;
  const budget = o.budgetedHours * o.rate;
  return {
    budget,
    absorbed: o.standardHours * o.rate,
    cost: o.standardHours * o.rate - o.actual,
    expenditure: budget - o.actual,
    volume: (o.standardHours - o.budgetedHours) * o.rate,
    efficiency: (o.standardHours - o.hoursWorked) * o.rate,
    capacity: (o.hoursWorked - possible) * o.rate,
    calendar: (possible - o.budgetedHours) * o.rate,
  };
}

/** One product. `cost` is its standard cost a unit: total cost for profit, variable cost for contribution. */
export interface ProductSales {
  budgeted: number;
  price: number;
  sold: number;
  actualPrice: number;
  cost: number;
}

/** The actual total number of units, split in the budgeted mix. */
export function revisedUnits(lines: readonly ProductSales[]): number[] {
  lines.forEach(check);
  const budgeted = lines.reduce((s, l) => s + l.budgeted, 0);
  if (budgeted <= 0) throw new RangeError('the budgeted units must be above zero');
  const sold = lines.reduce((s, l) => s + l.sold, 0);
  return lines.map((l) => (sold * l.budgeted) / budgeted);
}

export function salesVariances(lines: readonly ProductSales[]) {
  const revised = revisedUnits(lines);
  const by = (rate: (l: ProductSales) => number) => {
    const at = (units: (l: ProductSales, i: number) => number) => lines.reduce((s, l, i) => s + units(l, i) * rate(l), 0);
    const [budget, standard, atRevised] = [at((l) => l.budgeted), at((l) => l.sold), at((_, i) => revised[i] as number)];
    return { budget, standard, volume: standard - budget, mix: standard - atRevised, quantity: atRevised - budget };
  };
  const price = lines.reduce((s, l) => s + l.sold * (l.actualPrice - l.price), 0);
  const [value, margin] = [by((l) => l.price), by((l) => l.price - l.cost)];
  return { price, value: { ...value, total: price + value.volume }, margin: { ...margin, total: price + margin.volume } };
}
