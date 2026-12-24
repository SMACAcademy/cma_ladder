/** Shared by the company accounts topics of Paper 10 (A65 onwards): companies, people, sums per share, and readers of the printed question. */
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import { rupees } from '../C/costing.shared';

export { rate, signedErrors, twoMarks } from '../C/C22.shared';

/** Names that say nothing of the trade. */
const COMPANIES = [
  'Alaknanda Ltd', 'Bhargavi Ltd', 'Chitravati Ltd', 'Dhansiri Ltd', 'Gomati Ltd', 'Hemavati Ltd', 'Indrayani Ltd', 'Jhelum Ltd',
  'Koyna Ltd', 'Lohit Ltd', 'Manjira Ltd', 'Netravati Ltd', 'Penna Ltd', 'Ramganga Ltd', 'Sabari Ltd', 'Tawa Ltd',
] as const;
export const pickCompany = (rng: Rng): string => rng.pick(COMPANIES);
/** Two different companies. */
export const pickTwoCompanies = (rng: Rng): [string, string] => rng.shuffle(COMPANIES).slice(0, 2) as [string, string];

/** Shareholders, employees and directors. */
const PEOPLE = ['Aditi', 'Bhuvan', 'Charu', 'Deepak', 'Esha', 'Farhan', 'Gayatri', 'Harish', 'Ishaan', 'Jaya', 'Kabir', 'Leela', 'Mihir', 'Nafisa', 'Omkar', 'Pallavi', 'Rohan', 'Sneha', 'Tushar', 'Urmila'] as const;
export const pickPerson = (rng: Rng): string => rng.pick(PEOPLE);
export const pickTwoPeople = (rng: Rng): [string, string] => rng.shuffle(PEOPLE).slice(0, 2) as [string, string];

/** '12,000' for a number of shares. */
export const nos = (n: number): string => rupees(n).replace('₹ ', '');
/** Whole and above zero. */
export const whole = (...xs: number[]): boolean => xs.every((x) => x > 0 && Math.abs(x - Math.round(x)) < 1e-6);

/** Every number of shares printed as '12,000 shares', '12,000 equity shares' or '12,000 options', in order. */
export const sharesIn = (q: Pick<McqQuestion, 'prompt'>): number[] =>
  [...q.prompt.text.matchAll(/(\d[\d,]*) (?:(?:equity|new|such|fresh|forfeited|of these|of the|partly paid|fully paid|fully called) )*(?:shares|options)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));

