/**
 * Leases under AS 19: present values with printed factors, the first record of the lessee, the split of each rent,
 * the lessor's investment, operating rents spread evenly, and sale and leaseback. The opening figures of a lessee
 * under Ind AS 116 are here too.
 */

/** The present value factor for `year` years, rounded to three places as in the tables given in problems. */
export const factor = (ratePct: number, year: number): number => Math.round(1000 / (1 + ratePct / 100) ** year) / 1000;
/** The annuity factor as the sum of the printed factors. */
export const annuity = (ratePct: number, years: number): number => {
  let sum = 0;
  for (let y = 1; y <= years; y += 1) sum += Math.round(factor(ratePct, y) * 1000);
  return sum / 1000;
};
/** Present value of equal rents at the end of each year, with a sum at the end of the last. */
export const presentValue = (rent: number, years: number, endSum: number, ratePct: number): number => Math.round((rent * annuity(ratePct, years) + endSum * factor(ratePct, years)) * 1000) / 1000;

export interface LeaseYear {
  year: number;
  opening: number;
  /** Finance charge of the lessee, or finance income of the lessor. */
  finance: number;
  paid: number;
  principal: number;
  closing: number;
}
/**
 * The split of rents paid at the end of each year. Charges are rounded to whole rupees, and the last one is whatever
 * brings the balance to nil.
 */
export function schedule(opening: number, payments: readonly number[], ratePct: number): LeaseYear[] {
  let balance = opening;
  return payments.map((paid, i) => {
    const start = balance;
    const last = i === payments.length - 1;
    const finance = last ? paid - start : Math.round((start * ratePct) / 100);
    balance = start + finance - paid;
    return { year: i + 1, opening: start, finance, paid, principal: paid - finance, closing: balance };
  });
}

/** Years over which the lessee writes off a leased asset. */
export const writeOffYears = (leaseTerm: number, usefulLife: number, ownershipCertain: boolean): number => (ownershipCertain ? usefulLife : Math.min(leaseTerm, usefulLife));

export interface Split {
  /** Taken to profit and loss at once: a profit, or a loss with a minus sign. */
  now: number;
  /** Deferred and spread over later years; a loss has a minus sign. */
  deferred: number;
}
/**
 * Sale and leaseback under AS 19 where the leaseback is an operating lease. A fall of fair value below the carrying
 * amount is a loss at once. `compensated` says that a loss is made good by future rents below the market.
 */
export function saleAndLeaseback(carrying: number, fair: number, price: number, compensated = false): Split {
  const fall = Math.max(0, carrying - fair);
  const base = carrying - fall;
  if (price > fair) return { now: fair - base - fall, deferred: price - fair };
  const result = price - base;
  if (result < 0 && compensated) return { now: 0 - fall, deferred: result };
  return { now: result - fall, deferred: 0 };
}

export interface RightOfUse {
  liability: number;
  paidBefore?: number;
  incentive?: number;
  directCosts?: number;
  restoration?: number;
}
/** The right-of-use asset at the start, under Ind AS 116. */
export const rightOfUse = (p: RightOfUse): number => p.liability + (p.paidBefore ?? 0) - (p.incentive ?? 0) + (p.directCosts ?? 0) + (p.restoration ?? 0);
