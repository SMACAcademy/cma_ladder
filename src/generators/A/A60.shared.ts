/** A59 to A64 shared pieces: companies with neutral names, and the conventions the accounting standards questions print. */
import type { Rng } from '../rng';

export { rate, signedErrors, twoMarks } from '../C/C22.shared';

const COMPANIES = [
  'Arunima Ltd', 'Bhairavi Ltd', 'Charukesi Ltd', 'Devagiri Ltd', 'Hamsadhwani Ltd', 'Hindola Ltd', 'Kedara Ltd',
  'Lalita Ltd', 'Mohana Ltd', 'Revagupti Ltd', 'Saveri Ltd', 'Shankara Ltd',
] as const;
export const pickCompany = (rng: Rng): string => rng.pick(COMPANIES);

export const LAKH = 100_000;
export const USES_AS = 'The company follows the Accounting Standards notified for companies, and not Ind AS.';
export const YEAR_END = 'The year ends on 31 March.';
/** Whole and above zero. */
export const whole = (...xs: number[]): boolean => xs.every((x) => Number.isInteger(Math.round(x * 1e6) / 1e6) && x > 0);
