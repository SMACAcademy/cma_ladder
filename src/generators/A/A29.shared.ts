/** A29 to A34 shared pieces: firms and people with neutral names, amounts, and words that name a side. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Rng } from '../rng';
import { grab, rupees } from '../C/costing.shared';

export { signedErrors, twoMarks } from '../C/C22.shared';

const FIRMS = [
  'Amudha Traders', 'Belgaum Stores', 'Chitra Enterprises', 'Dhanush Traders', 'Eshwar Stores', 'Gomti Enterprises',
  'Hiranya Traders', 'Jamuna Stores', 'Kalindi Enterprises', 'Mandovi Traders', 'Nandi Enterprises', 'Pranav Stores',
] as const;
export const pickTrader = (rng: Rng): string => rng.pick(FIRMS);

const PEOPLE = ['Arvind', 'Bhavna', 'Dinesh', 'Farida', 'Gurmeet', 'Harini', 'Imran', 'Jyoti', 'Kabir', 'Leela', 'Manish', 'Nandini', 'Omkar', 'Preeti', 'Rohit', 'Sunita', 'Thomas', 'Usha'] as const;
/** `n` different people. */
export const pickPeople = (rng: Rng, n: number): string[] => rng.shuffle(PEOPLE).slice(0, n);
export const pickPerson = (rng: Rng): string => rng.pick(PEOPLE);

/** Whole and above zero, with nothing lost to binary fractions. */
export const whole = (...xs: number[]): boolean => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-6 && x > 0);

/** A two-column list of labels and amounts. */
export const list = (head: string, xs: readonly (readonly [string, number])[], caption?: string): Table[] => [table([head, 'Amount'], xs.map(([l, n]) => [l, rupees(n)]), caption)];

/** The amount that follows a phrase in the question. */
export const after = (q: Pick<McqQuestion, 'prompt'>, phrase: string): number => grab(q, new RegExp(`${phrase} ₹ ([\\d,]+)`));

const MONTHS = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March'] as const;
/** The first day of the month that leaves `months` months until 31 March of the financial year that starts in `year`. */
export const firstDay = (months: number, year: number): string => `1 ${MONTHS[12 - months]} ${12 - months >= 9 ? year + 1 : year}`;
/** The last day of the month that ends `months` months after 1 April of `year`. */
export const lastDay = (months: number, year: number): string => {
  const days = [30, 31, 30, 31, 31, 30, 31, 30, 31, 31, (year + 1) % 4 === 0 ? 29 : 28, 31][months - 1];
  return `${days} ${MONTHS[months - 1]} ${months > 9 ? year + 1 : year}`;
};
/** Months from a date printed as '1 July 2026' to another, both on month boundaries. */
export const monthsBetween = (from: string, to: string): number => {
  const [a, b] = [from, to].map((d) => {
    const [day, month, y] = d.split(' ');
    return Number(y) * 12 + MONTHS.indexOf(month as 'April') + (MONTHS.indexOf(month as 'April') >= 9 ? -12 : 0) + (Number(day) > 1 ? 1 : 0);
  }) as [number, number];
  return b - a;
};
