/**
 * Economic value added (EVA) used to steer the centres of a firm: a shared asset charged by use, the change of EVA
 * from one year to the next in three effects, and the best use of a limited amount of capital.
 *
 *   EVA            = operating profit after tax - capital x rate
 *   profit effect  = new profit - old profit
 *   capital effect = (old capital - new capital) x old rate
 *   rate effect    = (old rate - new rate) x new capital
 *
 * The three effects add up to the change of EVA. Rates are in per cent. Pure functions on exact figures.
 */
import { eva } from '../costing/divisions';

export interface CentreYear {
  /** Operating profit after tax. */
  nopat: number;
  capital: number;
  /** Cost of capital in per cent. */
  rate: number;
}

export interface EvaChange {
  profit: number;
  capital: number;
  rate: number;
  total: number;
}

export function evaChange(before: CentreYear, after: CentreYear): EvaChange {
  const profit = after.nopat - before.nopat;
  const capital = ((before.capital - after.capital) * before.rate) / 100;
  const rate = ((before.rate - after.rate) * after.capital) / 100;
  return { profit, capital, rate, total: eva(after.nopat, after.capital, after.rate) - eva(before.nopat, before.capital, before.rate) };
}

/** Splits an amount in proportion to use, such as square metres. */
export function shareByUse(amount: number, uses: readonly number[]): number[] {
  const all = uses.reduce((a, b) => a + b, 0);
  if (uses.some((u) => !(u >= 0)) || !(all > 0)) throw new RangeError('uses must not be negative, and their sum must be above zero');
  return uses.map((u) => (amount * u) / all);
}

export interface Plan {
  name: string;
  capital: number;
  nopat: number;
}

export interface Choice {
  names: string[];
  capital: number;
  nopat: number;
  value: number;
}

/** Every set of plans that the budget allows, each plan whole or not at all; the set with the most EVA first. */
export function choicesWithin(budget: number, plans: readonly Plan[], rate: number): Choice[] {
  if (plans.length > 12) throw new RangeError('at most 12 plans');
  const sets: Choice[] = [];
  for (let mask = 1; mask < 1 << plans.length; mask++) {
    const chosen = plans.filter((_, i) => (mask >> i) & 1);
    const capital = chosen.reduce((a, p) => a + p.capital, 0);
    const nopat = chosen.reduce((a, p) => a + p.nopat, 0);
    if (capital <= budget) sets.push({ names: chosen.map((p) => p.name), capital, nopat, value: eva(nopat, capital, rate) });
  }
  return sets.sort((a, b) => b.value - a.value);
}
