/**
 * Real options: rights over a project valued on a tree with risk-neutral chances, or by the Black-Scholes formula.
 *
 * `worth` is the present value of the later cash flows of the project, without the outlay. Up and down are multipliers
 * for one year (1.5 and 0.7), the risk-free rate is a percentage a year, compounded yearly on a tree and continuously in
 * the formula. All values come back unrounded.
 */
import { normalArea } from '../stats/distribution';

export interface Moves {
  up: number;
  down: number;
  /** Risk-free rate, percent a year. */
  ratePct: number;
}

/** The chance of the good case at which the project earns just the risk-free rate. */
export function neutralChance({ up, down, ratePct }: Moves): number {
  const growth = 1 + ratePct / 100;
  if (!(down < growth && growth < up)) throw new RangeError(`the risk-free growth ${growth} must lie between ${down} and ${up}`);
  return (growth - down) / (up - down);
}

/** Two values a year from now, as one value today. */
export const stepBack = (good: number, bad: number, m: Moves): number => {
  const q = neutralChance(m);
  return (q * good + (1 - q) * bad) / (1 + m.ratePct / 100);
};

/** Worth of the project after `years` years, the best case first. */
export const worths = (worth: number, m: Moves, years: number): number[] => Array.from({ length: years + 1 }, (_, bad) => worth * m.up ** (years - bad) * m.down ** bad);

/** What using the right brings at a worth of the project; the owner may also leave it unused. */
export type PayOff = (worth: number) => number;
/** To pay `cost` for `share` of the project once more: 0.4 adds 40%. */
export const toGrow = (share: number, cost: number): PayOff => (v) => share * v - cost;
/** To give up `share` of the project (1 for all of it) for `money`. */
export const toLeave = (money: number, share = 1): PayOff => (v) => money - share * v;
/** To pay `cost` for the whole project. */
export const toStart = (cost: number): PayOff => (v) => v - cost;

/** Value today of a right that may be used at the end of the last year or, if `early`, at the end of any year or at once. */
export function rightOnTree(worth: number, m: Moves, years: number, pay: PayOff, early = false): number {
  let values = worths(worth, m, years).map((v) => Math.max(0, pay(v)));
  for (let year = years - 1; year >= 0; year--) {
    const at = worths(worth, m, year);
    values = at.map((v, i) => {
      const kept = stepBack(values[i] as number, values[i + 1] as number, m);
      return early ? Math.max(kept, pay(v)) : kept;
    });
  }
  return values[0] as number;
}

/** Area under the normal curve to the left of z. */
export const areaBelow = (z: number): number => (z >= 0 ? 0.5 + normalArea(z) : 0.5 - normalArea(-z));

export interface Terms {
  /** Present value of the cash flows the right gives access to. */
  worth: number;
  /** Money paid (or received) when the right is used. */
  price: number;
  years: number;
  /** Risk-free rate, percent a year, compounded continuously. */
  ratePct: number;
  /** Standard deviation of the yearly return on the project, percent. */
  volatilityPct: number;
}

export function distances({ worth, price, years, ratePct, volatilityPct }: Terms): { d1: number; d2: number } {
  const s = volatilityPct / 100;
  const d1 = (Math.log(worth / price) + (ratePct / 100 + (s * s) / 2) * years) / (s * Math.sqrt(years));
  return { d1, d2: d1 - s * Math.sqrt(years) };
}

/** From areas and a discount factor that are given, as in an exam. */
export const callFromAreas = (worth: number, price: number, factor: number, n1: number, n2: number): number => worth * n1 - price * factor * n2;
/** `n1` and `n2` are the areas to the left of d1 and d2. */
export const putFromAreas = (worth: number, price: number, factor: number, n1: number, n2: number): number => price * factor * (1 - n2) - worth * (1 - n1);

export function callValue(t: Terms): number {
  const { d1, d2 } = distances(t);
  return callFromAreas(t.worth, t.price, Math.exp((-t.ratePct / 100) * t.years), areaBelow(d1), areaBelow(d2));
}
export function putValue(t: Terms): number {
  const { d1, d2 } = distances(t);
  return putFromAreas(t.worth, t.price, Math.exp((-t.ratePct / 100) * t.years), areaBelow(d1), areaBelow(d2));
}
