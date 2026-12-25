/**
 * Planning and operating variances of one cost. A favourable variance is above zero, an adverse one below.
 *
 *   original standard - revised standard = planning variance
 *   revised standard  - actual           = operating variance
 *
 * Quantities are those for the output that was made. The two parts of usage are valued at the original standard price
 * and the two parts of price are taken on the actual quantity, so that each pair adds up to the usual variance:
 *
 *   usage: (SQ - RQ) x SP + (RQ - AQ) x SP = (SQ - AQ) x SP
 *   price: (SP - RP) x AQ + (RP - AP) x AQ = (SP - AP) x AQ
 *
 * `atRevised` gives the other custom: operating usage at the revised price, and the planning price part on the revised quantity.
 */
export interface Level {
  quantity: number;
  price: number;
}
export interface Split {
  planning: number;
  operating: number;
  total: number;
}
export interface PlanningOperating {
  price: Split;
  usage: Split;
  cost: Split;
  atRevised: { planningPrice: number; operatingUsage: number };
}

const split = (planning: number, operating: number): Split => ({ planning, operating, total: planning + operating });

export function planningOperating(original: Level, revised: Level, actual: Level): PlanningOperating {
  for (const x of [original, revised, actual].flatMap((l) => [l.quantity, l.price])) if (!Number.isFinite(x) || x < 0) throw new RangeError(`quantities and prices must be zero or more, got ${x}`);
  const price = split((original.price - revised.price) * actual.quantity, (revised.price - actual.price) * actual.quantity);
  const usage = split((original.quantity - revised.quantity) * original.price, (revised.quantity - actual.quantity) * original.price);
  return {
    price,
    usage,
    cost: split(price.planning + usage.planning, price.operating + usage.operating),
    atRevised: { planningPrice: (original.price - revised.price) * revised.quantity, operatingUsage: (revised.quantity - actual.quantity) * revised.price },
  };
}
