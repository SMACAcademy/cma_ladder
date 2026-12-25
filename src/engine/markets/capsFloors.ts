/**
 * Caps, floors and collars on a reference rate. Rates are percentages a year, times are years, money comes back unrounded.
 * The payment for a period follows the rate that was set at its start and is made at its end.
 */

/** What the buyer of a cap gets for one period. */
export const capPayment = (notional: number, refPct: number, capPct: number, years: number): number => (notional * Math.max(0, refPct - capPct) * years) / 100;
/** What the buyer of a floor gets for one period. */
export const floorPayment = (notional: number, refPct: number, floorPct: number, years: number): number => (notional * Math.max(0, floorPct - refPct) * years) / 100;

/** Worth of ₹ 1 at the end of each period, for a rate per period in per cent. */
export const annuity = (periodPct: number, periods: number): number => {
  let sum = 0;
  for (let k = 1; k <= periods; k++) sum += (1 + periodPct / 100) ** -k;
  return sum;
};
/** A premium paid at once as a yearly rate in per cent of the notional amount, spread with an annuity factor. */
export const premiumRate = (premium: number, notional: number, factor: number, periodsPerYear: number): number => ((premium / factor) * periodsPerYear * 100) / notional;

/** Cost of a floating loan with a cap: the lower of the two rates, with margin and the premium as a yearly rate. */
export const cappedCost = (refPct: number, marginPct: number, capPct: number, premiumPct: number): number => Math.min(refPct, capPct) + marginPct + premiumPct;
/** Reference rate kept in the band of a borrower's collar: cap bought, floor sold. */
export const inBand = (refPct: number, floorPct: number, capPct: number): number => Math.min(capPct, Math.max(floorPct, refPct));
