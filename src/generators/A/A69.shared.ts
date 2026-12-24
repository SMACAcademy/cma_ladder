/** A69 shared pieces: the sums of a redemption of preference shares, and the conventions that the questions print. */
import { rupees } from '../C/costing.shared';

export { nos, pickCompany, pickPerson, twoMarks, whole } from './company.shared';

export const FREE_SOURCE = 'The company is not one of those that must charge the premium on redemption to profits. It uses Securities Premium first.';
export const BOUND = 'Section 55(2)(d)(i) of the Companies Act, 2013 applies to the company, and the preference shares were issued after 1 April 2014. So the premium on redemption is charged to profits.';
export const CRR = 'Capital Redemption Reserve';

/** Transfer to Capital Redemption Reserve: the face value redeemed that no fresh issue replaces. */
export const reserveNeeded = (redeemed: number, freshNominal: number): number => Math.max(0, redeemed - freshNominal);

export interface IssueNeed {
  /** Face value of the preference shares. */
  redeem: number;
  /** Premium payable on redemption, in rupees. */
  premium: number;
  /** Profits available for dividend that the company is ready to use. */
  profits: number;
  /** Balance of Securities Premium before the new issue; 0 when the premium must come out of profits. */
  securitiesPremium: number;
  face: number;
  /** Premium on each new share that may be used for the premium on redemption; 0 when it may not. */
  usable: number;
}

/**
 * The fewest new shares. Profits first bear the part of the premium on redemption that Securities Premium, old and new,
 * does not cover; the rest of the profits and the face value of the new shares must reach the face value redeemed.
 */
export function fewestShares(n: IssueNeed): number {
  const enough = (n.redeem - n.profits) / n.face;
  const short = n.premium - n.securitiesPremium - enough * n.usable;
  const shares = short <= 0 ? enough : (n.redeem - n.profits + n.premium - n.securitiesPremium) / (n.face + n.usable);
  return Math.max(0, Math.ceil(shares - 1e-9));
}

/** '4,000 10% Preference Shares of ₹ 100 each'. */
export const preference = (n: number, rate: number): string => `${rupees(n).replace('₹ ', '')} ${rate}% Preference Shares of ₹ 100 each`;
