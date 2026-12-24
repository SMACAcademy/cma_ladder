/**
 * A yearly plan of one product and the profit that it has to reach.
 *
 *   profit = units x (price - variable cost) - fixed cost
 *   units for a goal = (fixed cost + goal) / contribution, with one more fixed sum if a limit is passed
 *   wages at a better efficiency ratio = wages x old ratio / new ratio
 *
 * Pure functions on exact figures; the caller rounds.
 */
export interface Plan {
  units: number;
  price: number;
  variable: number;
  fixed: number;
}

const valid = (p: Plan) => {
  for (const [name, x] of Object.entries(p)) if (!Number.isFinite(x) || x < 0) throw new RangeError(`${name} must be zero or more, got ${x}`);
};

export function planProfit(p: Plan): number {
  valid(p);
  return p.units * (p.price - p.variable) - p.fixed;
}

/** Units that bring the goal. Above `limit` units the sum `extra` is spent as well. */
export function unitsForGoal(p: Omit<Plan, 'units'>, goal: number, step: { limit: number; extra: number } = { limit: Infinity, extra: 0 }): number {
  const contribution = p.price - p.variable;
  if (!(contribution > 0)) throw new RangeError('a unit must bring a contribution');
  const below = (p.fixed + goal) / contribution;
  if (below <= step.limit) return below;
  return (p.fixed + step.extra + goal) / contribution;
}

/** Cost of the same work after the efficiency ratio has changed, with people paid by the hour. */
export function costAtEfficiency(cost: number, from: number, to: number): number {
  if (!(from > 0) || !(to > 0)) throw new RangeError('an efficiency ratio must be above zero');
  return (cost * from) / to;
}
