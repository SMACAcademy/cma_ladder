/** Sums of digital payments and loans: fees with a floor and a cap, money that arrives earlier, small fraud losses, short loans, and lending spread over many borrowers. */

/** A fee on payments above `from`, never more than `cap` for one payment. */
export const cappedFee = (payment: number, f: { from: number; pct: number; cap: number }): number => (payment <= f.from ? 0 : Math.min(f.cap, (payment * f.pct) / 100));

/** What a year of earlier money is worth: money of `days` days at a yearly rate. */
export const floatValue = (perDay: number, days: number, ratePct: number): number => (perDay * days * ratePct) / 100;

/** Compensation for a net loss: a share of it, with a highest sum. */
export const lossCompensation = (net: number, sharePct: number, most: number): number => Math.min(most, (net * sharePct) / 100);

/** Yearly rate of a loan repaid in one sum: all charges on the money really received, for 365 days. */
export const shortLoanRate = (received: number, repaid: number, days: number): number => (((repaid - received) / received) * 36500) / days;

/** What a pool of loans for one year brings, in percent of the money lent: `lostPct` of the borrowers pay nothing back, the others pay loan and interest; the fee is taken on the money lent. */
export const poolReturn = (ratePct: number, lostPct: number, feePct: number): number => ((100 - lostPct) * (100 + ratePct)) / 100 - 100 - feePct;

/** What a lender loses on bad loans when a guarantee pays the first part of the losses, up to a share of all loans given. */
export const lossAfterGuarantee = (lent: number, bad: number, guaranteePct: number): number => Math.max(0, bad - (lent * guaranteePct) / 100);
