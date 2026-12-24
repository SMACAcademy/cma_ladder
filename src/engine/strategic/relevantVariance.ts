/**
 * Variances of an input at what they really cost the firm. A favourable variance is above zero, an adverse one below.
 *
 * If the input is scarce, a unit of it that is wasted costs its standard price and also the contribution that it would
 * have earned: contribution of a product / input for a product. If it is not scarce, only the price is lost, or nothing
 * at all when it has been paid for anyway.
 */
export interface Resource {
  /** Standard kilograms or hours for the output made. */
  standard: number;
  /** Kilograms or hours used, or paid. */
  actual: number;
  standardPrice: number;
  /** Budgeted contribution of a product, after all variable costs at standard. */
  contribution: number;
  /** Standard input for one product. */
  perUnit: number;
}

/** What a wasted unit of a scarce input costs. */
export function costOfAScarceUnit({ standardPrice, contribution, perUnit }: Pick<Resource, 'standardPrice' | 'contribution' | 'perUnit'>): number {
  if (!(perUnit > 0)) throw new RangeError('the input for a product must be above zero');
  if (!(standardPrice >= 0) || !(contribution >= 0)) throw new RangeError('price and contribution must be zero or more');
  return standardPrice + contribution / perUnit;
}

/** The usage or efficiency variance as it is usually reported, the contribution that goes with it, and the two together. */
export function relevantUsage(x: Resource): { usual: number; contribution: number; relevant: number } {
  const gap = x.standard - x.actual;
  const relevant = gap * costOfAScarceUnit(x);
  return { usual: gap * x.standardPrice, contribution: relevant - gap * x.standardPrice, relevant };
}
