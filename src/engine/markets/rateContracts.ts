/**
 * Forward rate agreements and futures on interest rates and bonds. Rates are percentages a year, times are years, and
 * money comes back unrounded. All interest inside one period is simple.
 */
const grow = (ratePct: number, years: number): number => 1 + (ratePct * years) / 100;

/** The rate for the stretch between two dates that lies in the rates up to each of them. */
export const forwardSimple = (shortPct: number, shortYears: number, longPct: number, longYears: number): number =>
  ((grow(longPct, longYears) / grow(shortPct, shortYears) - 1) / (longYears - shortYears)) * 100;
/** The rate for the whole time, out of the rate for the first part and the forward rate for the rest. */
export const longSimple = (shortPct: number, shortYears: number, forwardPct: number, restYears: number): number =>
  ((grow(shortPct, shortYears) * grow(forwardPct, restYears) - 1) / (shortYears + restYears)) * 100;

/** Settlement at the start of the period: what the seller pays to the buyer. Below nil, the buyer pays. */
export const settlementSum = (notional: number, refPct: number, agreedPct: number, years: number): number =>
  (notional * (refPct - agreedPct) * years) / 100 / grow(refPct, years);
/** The reference rate that led to a settlement in favour of the buyer (or against the buyer, below nil). */
export const rateBehind = (notional: number, sum: number, agreedPct: number, years: number): number =>
  ((sum / notional + (agreedPct * years) / 100) / (years * (1 - sum / notional))) * 100;

/**
 * Riskless profit at the end of the long period from a wrong agreed rate. Agreed rate too low: borrow short, lend long and
 * buy the agreement. Too high: borrow long, lend short and sell it. The agreement covers the short sum with its interest.
 */
export const profitFromWrongRate = (sum: number, shortPct: number, shortYears: number, longPct: number, longYears: number, agreedPct: number): number =>
  Math.abs(sum * (grow(longPct, longYears) - grow(shortPct, shortYears) * grow(agreedPct, longYears - shortYears)));

/** Price of a futures contract on a short rate, and back. */
export const priceOfRate = (ratePct: number): number => 100 - ratePct;
/** Worth of a move of the price by 0.01, for a contract on `months` months. */
export const tickWorth = (contract: number, months: number): number => (contract * months) / 120_000;
/** Contracts that move by as much as the interest on a sum for `months` months. */
export const contractsFor = (sum: number, months: number, contract: number, contractMonths: number): number => (sum / contract) * (months / contractMonths);

/** What the buyer of a bond futures contract pays for ₹ 100 face value of a delivered bond. */
export const invoicePrice = (futures: number, factor: number, accrued: number): number => futures * factor + accrued;
/** What delivery costs the seller for ₹ 100 face value: price of the bond less what the futures price brings. Accrued interest cancels out. */
export const costOfDelivery = (price: number, futures: number, factor: number): number => price - futures * factor;
/** Worth of ₹ 1 face value of a bond at the notional yield, with half-yearly coupons, right after a coupon. */
export function conversionFactor(couponPct: number, notionalPct: number, halfYears: number): number {
  const v = 1 / (1 + notionalPct / 200);
  let sum = v ** halfYears;
  for (let t = 1; t <= halfYears; t++) sum += (couponPct / 200) * v ** t;
  return sum;
}
