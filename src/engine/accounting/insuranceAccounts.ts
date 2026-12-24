/** Figures of insurers' accounts: premium earned, claims incurred, commission, unearned premium by days, and the surplus of a life fund. */

export interface Flow {
  /** Business written directly with customers. */
  direct: number;
  /** Business taken over from other insurers. */
  accepted: number;
  /** Business passed on to other insurers. */
  ceded: number;
}
/** Net premium, net claims paid or net commission: direct, plus reinsurance accepted, less reinsurance ceded. */
export const netOfReinsurance = (f: Flow): number => f.direct + f.accepted - f.ceded;

export interface Reserve {
  opening: number;
  closing: number;
}
/** What the reserve takes from net premium when it grows, or gives when it shrinks. */
export const premiumEarned = (net: number, reserve: Reserve): number => net - (reserve.closing - reserve.opening);

/** Net claims paid, moved from payment to event by the claims outstanding at both ends. */
export const claimsIncurred = (paid: number, outstanding: Reserve): number => paid + outstanding.closing - outstanding.opening;

/** The part of a premium that belongs to the days after the year end. */
export const unearnedPremium = (premium: number, daysLeft: number, days = 365): number => (premium * daysLeft) / days;

export interface Claim {
  /** Year in which the insurer heard of the claim. */
  intimated: number;
  paid: number;
  amount: number;
}
/** Claims incurred in a year, by the year of intimation: paid in the year, plus open at its end, less open at its start. */
export function claimsOfYear(claims: readonly Claim[], year: number): { paid: number; opening: number; closing: number; incurred: number } {
  const add = (ok: (c: Claim) => boolean) => claims.filter(ok).reduce((s, c) => s + c.amount, 0);
  const paid = add((c) => c.paid === year);
  const opening = add((c) => c.intimated < year && c.paid >= year);
  const closing = add((c) => c.intimated <= year && c.paid > year);
  return { paid, opening, closing, incurred: claimsIncurred(paid, { opening, closing }) };
}

// ---------------------------------------------------------------- life insurance

export interface Valuation {
  /** Life fund on the date of valuation, after the interim bonus has been paid out of it. */
  fund: number;
  /** Net liability under the policies, as the actuary has valued it. */
  liability: number;
  interimBonus: number;
  /** Policyholders' share in per cent, at least 90 for policies with profits. */
  share: number;
}
/** The surplus of the valuation and its split. The interim bonus has already left the fund, so it is added back and then counted as paid. */
export function surplusSplit(v: Valuation): { shown: number; surplus: number; policyholders: number; shareholders: number; bonusDue: number } {
  const shown = v.fund - v.liability;
  const surplus = shown + v.interimBonus;
  const policyholders = (surplus * v.share) / 100;
  return { shown, surplus, policyholders, shareholders: surplus - policyholders, bonusDue: policyholders - v.interimBonus };
}
