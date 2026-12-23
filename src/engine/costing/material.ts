/**
 * Material control arithmetic: the economic order quantity, the yearly cost of an ordering plan, stock
 * levels and stock turnover.
 *
 *   economic order quantity = square root of (2 x yearly demand x cost per order / yearly cost of carrying one unit)
 *   reorder level = maximum usage x maximum lead time
 *   minimum level = reorder level - normal usage x normal lead time
 *   maximum level = reorder level + order quantity - minimum usage x minimum lead time
 *
 * Pure functions on exact figures; the caller rounds. Figures must be finite and not negative.
 */

function amount(name: string, n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${name} must be a finite amount of zero or more, got ${n}`);
  return n;
}

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}

// ---------------------------------------------------------------- order size

/** The order size at which yearly ordering cost equals yearly carrying cost and their sum is lowest. */
export const eoq = (demand: number, perOrder: number, carry: number): number =>
  Math.sqrt((2 * amount('demand', demand) * amount('cost per order', perOrder)) / above('carrying cost', carry));

export interface OrderPlan {
  /** Units needed in a year. */
  demand: number;
  /** Units bought in each order. */
  lot: number;
  /** Cost of placing one order. */
  perOrder: number;
  /** Price of one unit, after any discount. */
  price: number;
  /** Carrying cost for a year, as a percentage of the value of average stock. */
  carryPct: number;
}

export interface PlanCost {
  orders: number;
  purchase: number;
  ordering: number;
  carrying: number;
  total: number;
}

/** What a year of buying in lots costs. The average stock is half a lot: no safety stock is held. */
export function planCost(p: OrderPlan): PlanCost {
  const orders = amount('demand', p.demand) / above('order size', p.lot);
  const purchase = p.demand * amount('price', p.price);
  const ordering = orders * amount('cost per order', p.perOrder);
  const carrying = ((p.lot / 2) * p.price * amount('carrying rate', p.carryPct)) / 100;
  return { orders, purchase, ordering, carrying, total: purchase + ordering + carrying };
}

// ---------------------------------------------------------------- stock levels

/** Lowest, normal and highest value of usage per period, or of lead time in periods. */
export interface Range {
  min: number;
  normal: number;
  max: number;
}

export interface Levels {
  reorder: number;
  minimum: number;
  maximum: number;
  /** Midway between the minimum and the maximum level. */
  average: number;
}

export function stockLevels(usage: Range, lead: Range, lot: number): Levels {
  for (const [name, r] of [['usage', usage], ['lead time', lead]] as const) {
    if (!(amount(name, r.min) <= r.normal && r.normal <= amount(name, r.max))) throw new RangeError(`${name} must rise from minimum to maximum`);
  }
  const reorder = usage.max * lead.max;
  const minimum = reorder - usage.normal * lead.normal;
  const maximum = reorder + amount('order size', lot) - usage.min * lead.min;
  return { reorder, minimum, maximum, average: (minimum + maximum) / 2 };
}

// ---------------------------------------------------------------- turnover

export interface Turnover {
  consumed: number;
  average: number;
  times: number;
}

/** Material consumed and how many times the average of opening and closing stock was used up. */
export function stockTurnover(opening: number, purchases: number, closing: number): Turnover {
  const consumed = amount('consumption', amount('opening stock', opening) + amount('purchases', purchases) - amount('closing stock', closing));
  const average = above('average stock', (opening + closing) / 2);
  return { consumed, average, times: consumed / average };
}
