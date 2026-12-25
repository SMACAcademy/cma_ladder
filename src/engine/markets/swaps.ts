/**
 * Swaps: interest for a number of days, the gain from a difference in relative cost, the net payment of a date, the
 * value of a running swap as the difference of two bonds, and credit default swaps. Rates are percentages a year, a
 * margin is the part above the reference rate, and money comes back unrounded.
 */
const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Simple interest for `days` out of a year of `basis` days. */
export const interestFor = (principal: number, ratePct: number, days: number, basis = 365): number => (principal * ratePct * days) / (100 * basis);

/** What a borrower pays: a fixed rate, or a margin over the reference rate. */
export interface Offer {
  fixed: number;
  margin: number;
}
export interface SwapGain {
  /** How much dearer the second borrower is, fixed and floating. */
  fixedGap: number;
  floatGap: number;
  /** Saving of both together, a year. */
  total: number;
  /** Does the first borrower take the fixed loan? */
  firstTakesFixed: boolean;
}
/** The whole gain when each borrows where it is relatively better off, and both want the other kind of rate. */
export function swapGain(first: Offer, second: Offer): SwapGain {
  const [fixedGap, floatGap] = [second.fixed - first.fixed, second.margin - first.margin];
  return { fixedGap, floatGap, total: Math.abs(fixedGap - floatGap), firstTakesFixed: fixedGap > floatGap };
}

/** Cheapest way to share out as many kinds of loan as there are borrowers, one each: costs[borrower][kind]. */
export function cheapestShare(costs: readonly (readonly number[])[]): { kinds: number[]; sum: number } {
  const walk = (i: number, used: readonly number[]): { kinds: number[]; sum: number } => {
    const row = costs[i];
    if (row === undefined) return { kinds: [...used], sum: 0 };
    let best = { kinds: [] as number[], sum: Infinity };
    row.forEach((cost, k) => {
      if (used.includes(k)) return;
      const rest = walk(i + 1, [...used, k]);
      if (rest.sum + cost < best.sum) best = { kinds: rest.kinds, sum: rest.sum + cost };
    });
    return best;
  };
  return walk(0, []);
}

/** Cost of a loan after a swap: own interest, plus what the swap pays, less what it brings. Margins and fixed rates are both added; the reference rate cancels out or stays. */
export const costAfter = (own: number, pays: number, gets: number): number => own + pays - gets;

/** What the payer of the fixed rate pays net; below nil, that party receives. */
export const netOfFixedPayer = (principal: number, fixedPct: number, floatPct: number, days: number, basis = 365): number => interestFor(principal, fixedPct - floatPct, days, basis);

/** Interest on one rupee when an overnight rate is added to the sum once a stretch: [rate, days] in turn. */
export const compounded = (stretches: readonly (readonly [rate: number, days: number])[], basis = 365): number =>
  stretches.reduce((g, [rate, days]) => g * (1 + interestFor(1, rate, days, basis)), 1) - 1;

/** The fixed side as a bond: level payments and the principal at the end, on a row of discount factors. */
export const fixedSide = (principal: number, payment: number, factors: readonly number[]): number => payment * total(factors) + principal * (factors[factors.length - 1] as number);
/** The floating side as a bond: right after the next payment it is worth its principal again. */
export const floatingSide = (principal: number, nextPayment: number, nextFactor: number): number => (principal + nextPayment) * nextFactor;
/** The fixed rate for a period at which both sides of a new swap are worth the same. */
export const parRate = (factors: readonly number[]): number => ((1 - (factors[factors.length - 1] as number)) / total(factors)) * 100;

/** Premium of a credit default swap for a stretch of days; the spread is in basis points a year. */
export const protectionPremium = (notional: number, spreadBp: number, days: number, basis = 365): number => interestFor(notional, spreadBp / 100, days, basis);
/** What the seller of protection pays in cash after a credit event. */
export const protectionPayment = (notional: number, recoveryPct: number): number => notional * (1 - recoveryPct / 100);
/** The yearly chance of default (in per cent) at which premium and expected payment are equal, time value left out. */
export const chanceBehind = (spreadPct: number, recoveryPct: number): number => (spreadPct / (100 - recoveryPct)) * 100;
