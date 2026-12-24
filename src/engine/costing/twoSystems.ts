/**
 * Marginal and absorption costing side by side over several years, with one overhead rate and one unit cost:
 * profits, under- or over-absorption, stock, and the sales at which absorption costing shows no profit.
 */
export interface YearOfOutput {
  made: number;
  sold: number;
  /** Fixed production overhead incurred in the year. */
  fixed: number;
}

export interface YearBothWays {
  opening: number;
  closing: number;
  /** Fixed overhead absorbed less incurred: above zero is over-absorption. */
  absorbed: number;
  marginal: number;
  absorption: number;
}

/** `rate` is fixed overhead absorbed per unit made; `opening` is stock at the start, valued at the same rate. */
export function yearsBothWays(years: readonly YearOfOutput[], unit: { contribution: number; rate: number }, opening = 0): YearBothWays[] {
  let stock = opening;
  return years.map(({ made, sold, fixed }) => {
    const start = stock;
    stock = start + made - sold;
    const absorbed = made * unit.rate - fixed;
    return { opening: start, closing: stock, absorbed, marginal: sold * unit.contribution - fixed, absorption: sold * (unit.contribution - unit.rate) + absorbed };
  });
}

/** Units to be sold for absorption costing to show neither profit nor loss when `made` units are produced. */
export const absorptionBreakEven = (made: number, unit: { contribution: number; rate: number }, fixed: number): number => (fixed - made * unit.rate) / (unit.contribution - unit.rate);
