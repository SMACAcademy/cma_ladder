/**
 * Costs of firms of one trade put on one footing, so that they can be compared or used for a uniform price.
 * Pure functions on exact figures; the caller rounds.
 */
export interface FirmBooks {
  units: number;
  /** Total cost as the firm reports it. */
  reported: number;
  /** Costs that the group counts and the books leave out, such as the rent of an own building or the owner's work. */
  missing?: number;
  /** Items in the books that the group keeps out, such as interest paid. */
  kept?: number;
  /** Depreciation in the books, and by the method of the group. */
  depreciation?: { booked: number; common: number };
}

export function onOneFooting({ units, reported, missing = 0, kept = 0, depreciation }: FirmBooks) {
  if (!(units > 0)) throw new RangeError(`units must be above zero, got ${units}`);
  const total = reported + missing - kept + (depreciation ? depreciation.common - depreciation.booked : 0);
  return { total, unit: total / units };
}

/** Yearly depreciation: by the straight line, and by the falling balance in a given year of use (1 is the first). */
export function depreciationOf(cost: number, percent: number, year: number) {
  if (!Number.isInteger(year) || year < 1 || !(percent > 0 && percent < 100)) throw new RangeError(`year must be 1 or more and the rate between 0 and 100, got ${year}, ${percent}`);
  let balance = cost;
  for (let y = 1; y < year; y++) balance -= (balance * percent) / 100;
  return { straight: (cost * percent) / 100, falling: (balance * percent) / 100 };
}

/** The price of a trade: weighted cost of a unit and a return on the capital that a unit ties up. */
export function uniformPrice(firms: readonly { units: number; cost: number; capital: number }[], percent: number) {
  const sum = (f: (x: (typeof firms)[number]) => number) => firms.reduce((a, x) => a + f(x), 0);
  const units = sum((x) => x.units);
  if (!(units > 0)) throw new RangeError('the firms must make at least one unit');
  const [cost, capital] = [sum((x) => x.units * x.cost) / units, sum((x) => x.capital) / units];
  return { cost, capital, price: cost + (capital * percent) / 100 };
}

/** The part of a gap in fixed cost a unit that comes from another use of the plant, valued at the first firm's own fixed cost. */
export const idlePlantPart = (fixedUnit: number, usedPercent: number, otherPercent: number): number => {
  if (!(usedPercent > 0) || !(otherPercent > 0)) throw new RangeError('the use of the plant must be above zero');
  return fixedUnit - (fixedUnit * usedPercent) / otherPercent;
};
