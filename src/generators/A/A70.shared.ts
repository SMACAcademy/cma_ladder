/** A70 and A71 shared pieces: debenture issues with neutral companies, and the conventions that the questions print. */
import { rupees } from '../C/costing.shared';
import type { Rng } from '../rng';

export { USES_AS } from './A60.shared';
export { nos, pickCompany, pickPerson, pickTwoCompanies, twoMarks, whole } from './company.shared';

export const LOSS_TOGETHER = 'A premium payable on redemption is recorded at the time of issue, with any discount on issue, in Loss on Issue of Debentures Account.';
export const PREMIUM_KEPT = 'A premium received on issue is credited to Securities Premium Account.';
export const NO_TAX = 'Ignore tax deducted at source.';

/** '5% discount' for −5, '10% premium' for 10, 'par' for 0. */
export const at = (r: number): string => (r === 0 ? 'par' : r < 0 ? `a discount of ${-r}%` : `a premium of ${r}%`);
/** '6,000 9% Debentures of ₹ 100 each'. */
export const debentures = (n: number, rate: number): string => `${rupees(n).replace('₹ ', '')} ${rate}% Debentures of ₹ 100 each`;
export const pickRate = (rng: Rng): number => rng.pick([8, 9, 10, 11, 12]);
