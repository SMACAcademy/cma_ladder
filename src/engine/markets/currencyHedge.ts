/**
 * Cover of a receipt or payment in foreign money with currency futures and options, compared with a forward contract and
 * with no cover, and currency swaps between two borrowers. Rates are rupees for one unit of foreign money. The premium of
 * an option is paid today and carries simple interest until the day of payment. Results come back unrounded.
 */
export type Side = 'pay' | 'receive';

/** Contracts that lie closest to a sum. */
export const contractsFor = (amount: number, size: number): number => Math.round(amount / size + 1e-9);
/** Gain of a futures position: who buys gains when the price rises. */
export const futuresGain = (bought: boolean, units: number, from: number, to: number): number => (bought ? 1 : -1) * units * (to - from);
/** Rupees paid (or received) in the end when a sum is dealt at the last spot rate and a futures position is closed out. A payer has bought futures. */
export const withFutures = (side: Side, amount: number, units: number, spotEnd: number, from: number, to: number): number =>
  amount * spotEnd + (side === 'pay' ? -1 : 1) * futuresGain(side === 'pay', units, from, to);

export interface OptionTerms {
  strike: number;
  /** Rupees for one unit of foreign money. */
  premium: number;
  /** Interest on the premium in per cent a year, and the time as a part of a year. */
  ratePct: number;
  t: number;
}
/** Premium for one unit with its interest, at the day of payment. */
export const premiumLater = (o: OptionTerms): number => o.premium * (1 + (o.ratePct / 100) * o.t);
/** Is the option used? A payer holds a call, a receiver a put. */
export const isUsed = (side: Side, o: OptionTerms, spotEnd: number): boolean => (side === 'pay' ? spotEnd > o.strike : spotEnd < o.strike);
/** Rupees paid (or received) for one unit, premium with interest included. */
export const rateWithOption = (side: Side, o: OptionTerms, spotEnd: number): number =>
  (isUsed(side, o, spotEnd) ? o.strike : spotEnd) + (side === 'pay' ? 1 : -1) * premiumLater(o);
/** Last spot rate at which the option does as well as a contract at `rate`. Beyond it the option does better. */
export const evenWith = (side: Side, o: OptionTerms, rate: number): number => rate + (side === 'pay' ? -1 : 1) * premiumLater(o);

/** What two borrowers can save together: A wants the foreign currency, B the home currency; each borrows where it is relatively better. */
export const swapSaving = (a: { home: number; foreign: number }, b: { home: number; foreign: number }): number => a.foreign + b.home - a.home - b.foreign;
/**
 * Value for the party that receives the foreign leg and pays the home leg: each leg is a bond with yearly interest.
 * `years` full years are left, and the next interest is due in one year.
 */
export function swapWorth(p: { foreign: number; home: number; spot: number; foreignCoupon: number; homeCoupon: number; foreignYield: number; homeYield: number; years: number }): { foreignLeg: number; homeLeg: number; worth: number } {
  const bond = (face: number, coupon: number, y: number) => {
    let v = 0;
    for (let k = 1; k <= p.years; k++) v += (face * coupon) / 100 / (1 + y / 100) ** k;
    return v + face / (1 + y / 100) ** p.years;
  };
  const foreignLeg = bond(p.foreign, p.foreignCoupon, p.foreignYield) * p.spot;
  const homeLeg = bond(p.home, p.homeCoupon, p.homeYield);
  return { foreignLeg, homeLeg, worth: foreignLeg - homeLeg };
}
