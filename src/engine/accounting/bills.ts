/**
 * Bills of exchange: due dates, interest and accommodation.
 *
 * Days of grace: three, for a bill payable after date or after sight. A due date on a public holiday moves back to the
 * preceding business day. A term in months is counted in calendar months; a term in days leaves out the first day.
 */

export const GRACE = 3;
const DAY = 86_400_000;

/** A date without a clock, so that no time zone can move it. */
export const day = (year: number, month: number, date: number): Date => new Date(Date.UTC(year, month - 1, date));
export const addDays = (d: Date, n: number): Date => new Date(d.getTime() + n * DAY);
export const daysBetween = (from: Date, to: Date): number => Math.round((to.getTime() - from.getTime()) / DAY);

/** The same date `n` months later, or the last day of that month if it has no such date. */
export function addMonths(d: Date, n: number): Date {
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d.getUTCDate(), last)));
}

export type Term = { months: number } | { days: number };

/** The due date with grace, moved back over public holidays and Sundays. `isHoliday` names the public holidays. */
export function dueDate(from: Date, term: Term, isHoliday: (d: Date) => boolean = () => false): Date {
  let due = addDays('months' in term ? addMonths(from, term.months) : addDays(from, term.days), GRACE);
  while (due.getUTCDay() === 0 || isHoliday(due)) due = addDays(due, -1);
  return due;
}

/** Simple interest, or a discount or rebate, by months. */
export const forMonths = (amount: number, ratePct: number, months: number): number => (amount * ratePct * months) / 1200;
/** Simple interest or discount by days, in a year of 365 days. */
export const forDays = (amount: number, ratePct: number, days: number): number => (amount * ratePct * days) / 36_500;

/** The amount of a new bill: what is still owed after a part payment, with interest for the new term. */
export const renewedBill = (owed: number, paid: number, ratePct: number, months: number): number => owed - paid + forMonths(owed - paid, ratePct, months);

export interface SecondBill {
  /** What the first party has to find for the first bill. */
  ownPartOfFirst: number;
  /** What the first party gets in money when the second bill is discounted. */
  remitted: number;
  /** What the first party owes before the second bill falls due. */
  owed: number;
}
/**
 * Mutual accommodation: the first party cannot send money for the first bill and accepts a second one, which the other
 * party discounts. The other party meets the first bill and sends the first party the rest of an agreed share.
 */
export function secondBill(first: number, second: number, discount: number, share: number): SecondBill {
  const ownPartOfFirst = first * share;
  const remitted = (second - discount) * share - ownPartOfFirst;
  return { ownPartOfFirst, remitted, owed: ownPartOfFirst + remitted + discount * share };
}
