/**
 * Securitisation: who bears a loss, who is paid first, the interest and principal of a pool with prepayment, the part that a
 * lender has to keep by the RBI’s rules, and the smallest pool that is worth the trouble. Money comes back unrounded.
 */
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Shares out a sum over layers in the given order: each layer takes what it can. Used for losses (junior first) and for payments (senior first). */
export function fill(amount: number, layers: readonly number[]): number[] {
  let left = Math.max(0, amount);
  return layers.map((size) => {
    const taken = Math.min(size, left);
    left -= taken;
    return taken;
  });
}
/** The same sum shared out in proportion to the layers. */
export const proRata = (amount: number, layers: readonly number[]): number[] => layers.map((size) => (amount * size) / sum(layers));

export interface PoolYear { opening: number; interest: number; planned: number; prepaid: number; closing: number }
/**
 * A pool repaid in equal parts at the ends of `years` years. `prepay[y]` is the share (0 to 1) of what is still owed after the
 * instalment of year y + 1 that borrowers pay back early. The rest is again spread evenly over the years that remain.
 */
export function poolFlows(balance: number, ratePct: number, years: number, prepay: readonly number[] = []): PoolYear[] {
  let opening = balance;
  return Array.from({ length: years }, (_, i) => {
    const planned = opening / (years - i);
    const prepaid = (opening - planned) * (prepay[i] ?? 0);
    const row = { opening, interest: (opening * ratePct) / 100, planned, prepaid, closing: opening - planned - prepaid };
    opening = row.closing;
    return row;
  });
}

/**
 * Percentage of the book value that a lender must keep under the RBI’s directions of 28 November 2025: 5% for loans with an
 * original maturity of up to 24 months and for home loans, 10% above 24 months.
 */
export const retentionPct = (months: number, homeLoans = false): number => (homeLoans || months <= 24 ? 5 : 10);
/** Months for which a loan must have been held before it is passed on: 3 for a tenor of up to two years, 6 above. */
export const holdingMonths = (months: number): number => (months <= 24 ? 3 : 6);

/** Loss that a pool is expected to make, in per cent: share of loans that fail times the part of them that is lost. */
export const expectedLossPct = (failPct: number, lostPct: number): number => (failPct * lostPct) / 100;

/** Pool size from which on a yearly saving (in per cent of the pool) covers one-time costs spread evenly over the years. */
export const smallestPool = (oneTime: number, years: number, savingPct: number): number => ((oneTime / years) * 100) / savingPct;
