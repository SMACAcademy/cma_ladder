/** V11 shared pieces: a cast of goods with their unit figures, tables of present values, and readers. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { annuityFactor } from '@/engine/finance/investment';
import type { Factor, Plan } from '@/engine/investment/sensitivity';
import type { Rng } from '../rng';
import { cell, count } from '../C/costing.shared';
import { at, dec, lakh, tidy } from './V10.shared';

export { at, dec, evenly, keyed, LAKHS, lakh, lakh2, lakhs, patiently, pct, rowsOf, tidy, twoMarks, whole } from './V10.shared';
export { PAISE, rate } from '../K/K16.shared';

export interface Goods {
  firm: string;
  /** 'wooden puzzles' */
  many: string;
  /** 'puzzle' */
  one: string;
  /** Range of the selling price in rupees. */
  price: readonly [number, number];
}
export const GOODS: readonly Goods[] = [
  { firm: 'Abhisar Toys', many: 'wooden puzzles', one: 'puzzle', price: [160, 400] },
  { firm: 'Tejomaya Lamps', many: 'solar lamps', one: 'lamp', price: [250, 700] },
  { firm: 'Madhuvan Honey', many: 'jars of honey', one: 'jar', price: [150, 400] },
  { firm: 'Venuka Bamboo', many: 'bamboo trays', one: 'tray', price: [120, 350] },
  { firm: 'Vrishti Rainwear', many: 'raincoats', one: 'raincoat', price: [300, 800] },
  { firm: 'Tuhina Flasks', many: 'steel flasks', one: 'flask', price: [250, 700] },
  { firm: 'Ashmaka Candles', many: 'scented candles', one: 'candle', price: [120, 350] },
  { firm: 'Amogha Cushions', many: 'cushions', one: 'cushion', price: [180, 450] },
];
const dec3 = (x: number) => dec(x, 3);
export const pickGoods = (rng: Rng): Goods => rng.pick(GOODS);

/** Present values over the whole life, in ₹ lakh. */
export interface Values {
  sales: number;
  variable: number;
  fixed: number;
  outlay: number;
  npv: number;
}
export function pickValues(rng: Rng): Values {
  const sales = rng.step(200, 900, 10);
  const variable = rng.step(Math.ceil((0.35 * sales) / 5) * 5, 0.7 * sales, 5);
  const fixed = rng.step(20, 120, 5);
  const npv = rng.int(8, 60);
  return { sales, variable, fixed, outlay: sales - variable - fixed - npv, npv };
}
/** The rest left for the outlay must be a real investment. */
export const sensible = (v: Values): boolean => v.outlay >= 50 && v.npv <= 0.4 * v.outlay;
/** The values as a plan whose factor is one. */
export const planOf = (v: Omit<Values, 'npv'>): Plan => ({ ...v, annuity: 1 });

export const LABEL = { sales: 'Sales receipts', variable: 'Variable costs', fixed: 'Fixed costs paid in cash', outlay: 'Outlay', npv: 'NPV' } as const;
export const valuesTable = (v: Values, withNpv = true): Table =>
  table(['Item', 'Present value (₹ lakh)'], (['sales', 'variable', 'fixed', 'outlay', ...(withNpv ? ['npv' as const] : [])] as const).map((k) => [LABEL[k], count(v[k])]), 'Present values over the whole life');
export function readValues(q: Pick<McqQuestion, 'prompt'>): Omit<Values, 'npv'> {
  const x = (k: keyof typeof LABEL) => Number((cell(q, LABEL[k]) ?? 'NaN').replace(/,/g, ''));
  return { sales: x('sales'), variable: x('variable'), fixed: x('fixed'), outlay: x('outlay') };
}

export const WAY: Record<Factor, { name: string; move: 'fall' | 'rise'; sum: string }> = {
  price: { name: 'selling price', move: 'fall', sum: 'sales receipts' },
  units: { name: 'number of units sold', move: 'fall', sum: 'contribution (sales receipts less variable costs)' },
  variable: { name: 'variable cost per unit', move: 'rise', sum: 'variable costs' },
  fixed: { name: 'fixed costs', move: 'rise', sum: 'fixed costs' },
  outlay: { name: 'outlay', move: 'rise', sum: 'outlay' },
};

/** A project with its figures for one unit. Rupees a unit, lakhs a year. */
export interface UnitPlan {
  goods: Goods;
  units: number;
  price: number;
  cost: number;
  fixed: number;
  outlay: number;
  years: number;
  ratePct: number;
  factor: number;
  npv: number;
}
export const perYear = (units: number, each: number): number => tidy((units * each) / 1_00_000);
export function pickUnitPlan(rng: Rng): UnitPlan | null {
  const goods = pickGoods(rng);
  const price = rng.step(goods.price[0], goods.price[1], 10);
  const each = rng.step(Math.ceil((0.3 * price) / 10) * 10, 0.6 * price, 10);
  const units = rng.step(10_000, 60_000, 2_000);
  const fixed = rng.int(4, 40);
  const years = rng.int(4, 8);
  const ratePct = rng.pick([10, 12, 14, 15]);
  const factor = annuityFactor(ratePct, years, 3);
  const cash = tidy(perYear(units, each) - fixed);
  const outlay = rng.step(20, 400, 5);
  const npv = tidy(cash * factor - outlay);
  if (cash <= 5 || npv < 0.03 * outlay || npv > 0.35 * outlay) return null;
  return { goods, units, price, cost: price - each, fixed, outlay, years, ratePct, factor, npv };
}
export const asPlan = (u: UnitPlan): Plan => ({ outlay: u.outlay, sales: perYear(u.units, u.price), variable: perYear(u.units, u.cost), fixed: u.fixed, annuity: u.factor });
/** '₹ 1 a year for 5 years at 10% is worth ₹ 3.791 today.' */
export const factorNote = (u: Pick<UnitPlan, 'years' | 'ratePct' | 'factor'>): string => `₹ 1 a year for ${u.years} years is worth ₹ ${dec3(u.factor)} today at the cost of capital of ${u.ratePct}%.`;
export const FACTOR = /years is worth ₹ ([\d.]+) today/;
export const story = (u: UnitPlan): string =>
  `${u.goods.firm} plans a line for ${u.goods.many}. The outlay is ${lakh(u.outlay)}, and the line will run for ${u.years} years. Each year the firm expects to sell ${count(u.units)} units at ₹ ${u.price} each. The variable cost is ₹ ${u.cost} a unit, and fixed costs paid in cash are ${lakh(u.fixed)} a year.`;
export function readStory(q: Pick<McqQuestion, 'prompt' | 'conventions'>) {
  const t = q.prompt.text;
  const g = (re: RegExp) => Number((re.exec(t)?.[1] ?? 'NaN').replace(/,/g, ''));
  return {
    outlay: g(/outlay is ₹ ([\d.]+\d|\d) lakh/),
    years: g(/run for (\d+) years/),
    units: g(/sell ([\d,]+) units/),
    price: g(/units at ₹ (\d+) each/),
    cost: g(/variable cost is ₹ (\d+) a unit/),
    fixed: g(/in cash are ₹ ([\d.]+\d|\d) lakh/),
    factor: Number(FACTOR.exec([t, ...q.conventions].join(' '))?.[1]),
  };
}
export const least = <T>(xs: readonly T[], f: (x: T) => number): T => at([...xs].sort((a, b) => f(a) - f(b)), 0);
