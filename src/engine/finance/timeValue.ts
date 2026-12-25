/**
 * Time value of money beyond the level annuity: delayed and growing streams, loan schedules, saving towards a sum with
 * money in hand, real rates, compound growth, and the rules for doubling. Rates are percentages a period; money comes
 * back unrounded, except in a schedule, which is kept in whole rupees.
 */
import { discount, fvAnnuity, growth, instalmentFromPv, pvAnnuity } from './annuity';

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- streams

/** Value now of flows at the ends of years 1, 2, 3 and so on. */
export const presentWorth = (flows: readonly number[], ratePct: number): number => sum(flows.map((f, i) => f * discount(ratePct, i + 1)));

/** Value at the end of the last year of flows made at the ends of years 1, 2, 3 and so on. */
export const futureWorth = (flows: readonly number[], ratePct: number): number => sum(flows.map((f, i) => f * growth(ratePct, flows.length - 1 - i)));

/** Level payments whose first one falls at the end of year `wait` + 1. */
export const deferredAnnuityPv = (payment: number, ratePct: number, n: number, wait: number): number => pvAnnuity(payment, ratePct, n) * discount(ratePct, wait);

/** Payments that grow at `growthPct`, the first (`next`) one year from now, `n` in all. */
export function growingAnnuityPv(next: number, ratePct: number, growthPct: number, n: number): number {
  if (ratePct === growthPct) return (n * next) / (1 + ratePct / 100);
  return (next * (1 - (growth(growthPct, 1) / growth(ratePct, 1)) ** n)) / ((ratePct - growthPct) / 100);
}

// ---------------------------------------------------------------- loans

export interface LoanYear {
  opening: number;
  interest: number;
  principal: number;
  payment: number;
  closing: number;
}

/** Equal instalments at the end of each year, in whole rupees. The last one clears whatever rounding has left. */
export function loanSchedule(loan: number, ratePct: number, years: number): LoanYear[] {
  const instalment = Math.round(instalmentFromPv(loan, ratePct, years));
  let opening = loan;
  return Array.from({ length: years }, (_, i) => {
    const interest = Math.round((opening * ratePct) / 100);
    const principal = i === years - 1 ? opening : instalment - interest;
    const line = { opening, interest, principal, payment: principal + interest, closing: opening - principal };
    opening = line.closing;
    return line;
  });
}

/** Equal parts of the loan at the end of each year, with interest on what is still owed. */
export function equalPrincipalSchedule(loan: number, ratePct: number, years: number): LoanYear[] {
  const principal = loan / years;
  return Array.from({ length: years }, (_, i) => {
    const opening = loan - principal * i;
    const interest = (opening * ratePct) / 100;
    return { opening, interest, principal, payment: principal + interest, closing: opening - principal };
  });
}

/** Still owed just after payment number `paid`: the present value of the payments to come. */
export const balanceAfter = (instalment: number, ratePct: number, years: number, paid: number): number => (paid === years ? 0 : pvAnnuity(instalment, ratePct, years - paid));

// ---------------------------------------------------------------- saving

/** Yearly deposit that brings `inHand` up to `target` in `n` years. Deposits at the start of the year earn a year more. */
export function depositFor(target: number, inHand: number, ratePct: number, n: number, atStart = false): number {
  const gap = target - inHand * growth(ratePct, n);
  return gap / (fvAnnuity(1, ratePct, n) * (atStart ? growth(ratePct, 1) : 1));
}

// ---------------------------------------------------------------- rates

/** Rate left after inflation: (1 + nominal) ÷ (1 + inflation) − 1, in percent. */
export const realRate = (nominalPct: number, inflationPct: number): number => ((100 + nominalPct) / (100 + inflationPct) - 1) * 100;

/** Yearly rate of a loan for one year when a fee is taken off the sum paid out. */
export const costWithFee = (loan: number, ratePct: number, fee: number): number => (((loan * ratePct) / 100 + fee) / (loan - fee)) * 100;

/** Compound annual growth rate: (end ÷ start)^(1 ÷ years) − 1, in percent. */
export const compoundGrowth = (start: number, end: number, years: number): number => ((end / start) ** (1 / years) - 1) * 100;

export const doublingBy72 = (ratePct: number): number => 72 / ratePct;
export const doublingBy69 = (ratePct: number): number => 0.35 + 69 / ratePct;
