/**
 * Marginal costing arithmetic: profit under marginal and absorption costing, the cost, volume and
 * profit relations, the best use of a scarce resource and the point where two methods cost the same.
 *
 *   contribution = sales - variable cost;   profit = contribution - fixed cost
 *   absorption profit - marginal profit = fixed overhead in closing stock - fixed overhead in opening stock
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

// ---------------------------------------------------------------- one period, both ways

export interface Period {
  /** Selling price of a unit. */
  price: number;
  /** Variable production cost of a unit made in the period. */
  variable: number;
  /** Variable selling and administration cost of a unit sold. */
  variableSelling?: number;
  /** Fixed production overhead incurred in the period. */
  fixedProduction: number;
  /** Fixed administration and selling cost of the period. */
  fixedOther?: number;
  /** Fixed production overhead charged to each unit made. */
  fixedRate: number;
  made: number;
  sold: number;
  /** Units in stock at the start, with the cost they were made at (by default, this period's). */
  opening?: { units: number; variable?: number; fixedRate?: number };
}

export interface BothProfits {
  closingUnits: number;
  /** Stock values with and without fixed overhead. */
  closing: { marginal: number; absorption: number };
  opening: { marginal: number; absorption: number };
  contribution: number;
  absorbed: number;
  /** Fixed production overhead absorbed less incurred: above zero is over-absorbed. */
  overAbsorbed: number;
  marginal: number;
  absorption: number;
}

/** Both profits of a period. Units are sold first in, first out, and under- or over-absorption goes to the period's profit. */
export function bothProfits(p: Period): BothProfits {
  const [selling, other] = [p.variableSelling ?? 0, p.fixedOther ?? 0];
  const units = amount('opening units', p.opening?.units ?? 0);
  const closingUnits = amount('closing units', units + amount('units made', p.made) - amount('units sold', p.sold));
  if (closingUnits > p.made) throw new RangeError('some opening units are unsold; closing stock would need two rates');
  const openVariable = units * (p.opening?.variable ?? p.variable);
  const openFixed = units * (p.opening?.fixedRate ?? p.fixedRate);
  const closing = { marginal: closingUnits * p.variable, absorption: closingUnits * (p.variable + p.fixedRate) };
  const contribution = p.sold * (p.price - selling) - (openVariable + p.made * p.variable - closing.marginal);
  const marginal = contribution - p.fixedProduction - other;
  const absorbed = p.made * p.fixedRate;
  return {
    closingUnits,
    closing,
    opening: { marginal: openVariable, absorption: openVariable + openFixed },
    contribution,
    absorbed,
    overAbsorbed: absorbed - p.fixedProduction,
    marginal,
    absorption: marginal + (closing.absorption - closing.marginal) - openFixed,
  };
}

// ---------------------------------------------------------------- cost, volume and profit

/** Contribution as a percentage of sales. */
export const pvRatio = (sales: number, variableCost: number): number => ((sales - variableCost) / above('sales', sales)) * 100;
/** The same from two periods with unchanged prices and fixed cost: change in profit over change in sales. */
export const pvFromPeriods = (a: { sales: number; profit: number }, b: { sales: number; profit: number }): number => {
  if (a.sales === b.sales) throw new RangeError('the two periods must have different sales');
  return ((b.profit - a.profit) / (b.sales - a.sales)) * 100;
};
/** Units to sell for a wanted profit; 0 gives the break-even point. */
export const unitsFor = (fixed: number, contribution: number, profit = 0): number => (amount('fixed cost', fixed) + profit) / above('contribution', contribution);
/** Sales value for a wanted profit from the P/V ratio in per cent. */
export const salesFor = (fixed: number, ratio: number, profit = 0): number => ((amount('fixed cost', fixed) + profit) * 100) / above('P/V ratio', ratio);

// ---------------------------------------------------------------- decisions

export interface Line {
  /** Contribution of a unit. */
  contribution: number;
  /** Units of the scarce resource that one unit takes. */
  factor: number;
  /** The most that can be sold. */
  demand: number;
  /** Units already promised. */
  promised?: number;
}

/** Units of each product that earn the most from a scarce resource: promises first, then by contribution per unit of the resource. */
export function bestMix(lines: readonly Line[], available: number): number[] {
  const units = lines.map((l) => l.promised ?? 0);
  let left = available - lines.reduce((sum, l, i) => sum + (units[i] as number) * above('factor', l.factor), 0);
  if (left < 0) throw new RangeError('the resource does not cover the units already promised');
  const order = lines.map((_, i) => i).sort((a, b) => (lines[b] as Line).contribution / (lines[b] as Line).factor - (lines[a] as Line).contribution / (lines[a] as Line).factor);
  for (const i of order) {
    const l = lines[i] as Line;
    const more = Math.min(l.demand - (units[i] as number), Math.floor(left / l.factor + 1e-9));
    units[i] = (units[i] as number) + more;
    left -= more * l.factor;
  }
  return units;
}

/** Output at which two methods cost the same in all; the one with the higher fixed cost is cheaper above it. */
export function indifferencePoint(a: { fixed: number; variable: number }, b: { fixed: number; variable: number }): number {
  return above('the indifference point', (b.fixed - a.fixed) / (a.variable - b.variable));
}
