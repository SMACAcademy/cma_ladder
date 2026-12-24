/**
 * Sensitivity of an NPV: the change in one factor that brings it to nil, and the NPV after several changes at once.
 *
 * All amounts are in one unit of money. Sales, variable costs and fixed costs are the same in every year; `annuity` is the
 * factor for the life of the project. With a tax rate, the outlay is written off in equal parts over `years`, and tax is
 * paid or saved in the same year. Percentages are whole numbers: 5 for 5%. Nothing is rounded.
 */
export interface Plan {
  outlay: number;
  sales: number;
  variable: number;
  fixed: number;
  annuity: number;
  taxPct?: number;
  /** Needed with a tax rate only. */
  years?: number;
}
export type Factor = 'price' | 'units' | 'variable' | 'fixed' | 'outlay';
/** Per cent by which each factor differs from the plan; −5 for a fall of 5%. */
export type Changes = Partial<Record<Factor, number>>;

const up = (x: number | undefined) => 1 + (x ?? 0) / 100;
const kept = (p: Plan) => 1 - (p.taxPct ?? 0) / 100;
/** Present value of the tax saved by writing off one rupee of the outlay. */
function shield(p: Plan): number {
  if (!p.taxPct) return 0;
  if (!p.years) throw new RangeError('a plan with tax needs its years');
  return (p.taxPct / 100) * (p.annuity / p.years);
}

/** NPV after the changes. Units move sales and variable costs alike. */
export function planNpv(p: Plan, by: Changes = {}): number {
  const cash = p.sales * up(by.price) * up(by.units) - p.variable * up(by.variable) * up(by.units) - p.fixed * up(by.fixed);
  return cash * kept(p) * p.annuity - p.outlay * up(by.outlay) * (1 - shield(p));
}

/** The present value that moves in step with the factor. */
export function valueBehind(p: Plan, f: Factor): number {
  if (f === 'outlay') return p.outlay * (1 - shield(p));
  const yearly = { price: p.sales, units: p.sales - p.variable, variable: p.variable, fixed: p.fixed }[f];
  return yearly * kept(p) * p.annuity;
}

/** Per cent of a sum that the NPV amounts to: how far the sum may move the wrong way. */
export const margin = (npv: number, behind: number): number => (100 * npv) / behind;
/** Change of one factor, in the direction that hurts, at which the NPV is nil. */
export const marginOf = (p: Plan, f: Factor): number => margin(planNpv(p), valueBehind(p, f));

/** Highest tax rate before the NPV is nil. */
export function lastTaxRate(p: Omit<Plan, 'taxPct'> & { years: number }): number {
  const cash = p.sales - p.variable - p.fixed;
  return (100 * (cash * p.annuity - p.outlay)) / ((cash - p.outlay / p.years) * p.annuity);
}

/** Margin of working capital that is paid at the start and comes back at the end: only the interest on it is lost. */
export const workingCapitalMargin = (npv: number, capital: number, endFactor: number): number => margin(npv, capital * (1 - endFactor));

/** Per cent by which the units must grow after a price cut so that contribution comes back to `needed`. */
export const extraUnits = (units: number, needed: number, contributionEach: number): number => 100 * (needed / (contributionEach * units) - 1);

export interface Case {
  chance: number;
  npv: number;
}
export const expectedNpv = (cases: readonly Case[]): number => cases.reduce((s, c) => s + c.chance * c.npv, 0) / cases.reduce((s, c) => s + c.chance, 0);
