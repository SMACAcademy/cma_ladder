/** Figures of clubs and societies that are easy to turn the wrong way round: subscriptions, and life membership fees spread over years. */

export interface SubscriptionBalances {
  /** Due from members at the start and at the end of the year. */
  dueStart: number;
  dueEnd: number;
  /** Received in advance, at the start and at the end of the year. */
  aheadStart: number;
  aheadEnd: number;
  /** Arrears written off during the year. */
  writtenOff: number;
}

/** What members paid in a year in which subscriptions of `income` belong to the year. */
export const subscriptionsReceived = (income: number, b: SubscriptionBalances): number => income + b.dueStart - b.writtenOff - b.dueEnd - b.aheadStart + b.aheadEnd;

/** What belongs to a year in which members paid `received`. */
export const subscriptionIncome = (received: number, b: SubscriptionBalances): number => received - b.dueStart + b.writtenOff + b.dueEnd + b.aheadStart - b.aheadEnd;

/** What is left of `fee` when an equal share is transferred to income in each of `years` years and `passed` of them are over. */
export function lifeFeeLeft(fee: number, years: number, passed: number): number {
  if (!(years > 0) || passed < 0) throw new RangeError('years must be positive and passed must not be negative');
  return (fee * Math.max(years - passed, 0)) / years;
}
