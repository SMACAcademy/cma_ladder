/**
 * Control ratios that multiply together, in per cent, from counts of hours.
 *
 *   usage      = budgeted hours / most hours possible
 *   calendar   = budgeted hours of the days worked / budgeted hours
 *   capacity   = hours worked / budgeted hours of the days worked
 *   efficiency = standard hours of the output / hours worked
 *   activity   = standard hours of the output / budgeted hours = calendar x capacity x efficiency
 *
 * If the days worked are those of the budget, `possible` is left out, and capacity is hours worked / budgeted hours.
 *
 * Pure functions on exact figures; the caller rounds.
 */
export interface HoursOfPeriod {
  budgeted: number;
  worked: number;
  /** Standard hours of the output. */
  standard: number;
  /** Budgeted hours of the days really worked. */
  possible?: number;
  /** The most hours that the plant could run in the period. */
  maximum?: number;
}

export function hourRatios({ budgeted, worked, standard, possible = budgeted, maximum = budgeted }: HoursOfPeriod) {
  for (const x of [budgeted, worked, possible, maximum]) if (!Number.isFinite(x) || x <= 0) throw new RangeError(`hours must be above zero, got ${x}`);
  if (!(standard >= 0)) throw new RangeError('standard hours must be zero or more');
  return {
    usage: (100 * budgeted) / maximum,
    calendar: (100 * possible) / budgeted,
    capacity: (100 * worked) / possible,
    efficiency: (100 * standard) / worked,
    activity: (100 * standard) / budgeted,
  };
}

/** One efficiency ratio for several shops: all their standard hours over all their hours worked. */
export function jointEfficiency(shops: readonly { worked: number; standard: number }[]): number {
  const worked = shops.reduce((s, x) => s + x.worked, 0);
  if (!(worked > 0)) throw new RangeError('no hours were worked');
  return (100 * shops.reduce((s, x) => s + x.standard, 0)) / worked;
}
