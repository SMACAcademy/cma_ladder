/**
 * Two chains of cost set side by side: the part of a gap that idle plant explains, what experience does to a unit cost,
 * the use of plant that a target cost asks for, a price that shares a joint saving, and the least extra price for a
 * special product. Pure functions on exact figures; the caller rounds.
 */
const above = (name: string, ...xs: number[]) => {
  for (const x of xs) if (!(x > 0)) throw new RangeError(`${name} must be above zero, got ${x}`);
};

/** Fixed cost of a unit that goes if the plant is used as fully as the rival's. */
export const idleCost = (fixedUnit: number, usedPercent: number, rivalPercent: number): number => {
  above('the use of the plant', usedPercent, rivalPercent);
  return fixedUnit - (fixedUnit * usedPercent) / rivalPercent;
};

/** Unit cost after the total output ever made has doubled a number of times, each doubling leaving `percent` of the cost. */
export const experiencedCost = (cost: number, percent: number, doublings: number): number => cost * (percent / 100) ** doublings;

/** Use of the plant, in percent, at which variable and fixed cost of a unit come to a given total. */
export const loadForCost = (p: { target: number; variable: number; fixed: number; capacity: number }): number => {
  above('capacity', p.capacity);
  above('the room for fixed cost', p.target - p.variable);
  return (100 * p.fixed) / (p.target - p.variable) / p.capacity;
};

/** New price of a part when the supplier's cost rises by `extra`, the buyer saves `saved`, and the net gain is halved. */
export const sharedPrice = (price: number, extra: number, saved: number): number => price + extra + (saved - extra) / 2;

/** Extra price that keeps the profit when a special feature costs more and fewer units are sold. */
export const extraPriceNeeded = (p: { contribution: number; units: number; unitsAfter: number; extraUnit: number; extraFixed: number }): number => {
  above('units', p.units, p.unitsAfter);
  return (p.contribution * p.units + p.extraFixed) / p.unitsAfter + p.extraUnit - p.contribution;
};
