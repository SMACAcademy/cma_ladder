/**
 * Leasing: the loan beside the lease, rents and tax savings in money of today, the net advantage of leasing, break-even rents
 * for both sides, the rate hidden in a set of rents, and rent plans. Lists run from the end of year 1 unless a comment says
 * otherwise. Rates are percentages a year. Money comes back unrounded.
 */
const at = (xs: readonly number[], i: number): number => xs[i] ?? 0;
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Present value with the factors of years 1 to n. */
export const worth = (flows: readonly number[], factors: readonly number[]): number => sum(flows.map((x, i) => x * at(factors, i)));
/** The same sum for each of `n` years. */
export const each = (x: number, n: number): number[] => Array.from({ length: n }, () => x);

/** What a loan costs after tax each year, if interest saves tax at once. */
export const rateAfterTax = (ratePct: number, taxPct: number): number => (ratePct * (100 - taxPct)) / 100;

export interface LoanYear { opening: number; interest: number; principal: number; paid: number; closing: number }
/** A loan paid back by a fixed instalment. The last year clears what is left, so that rounding does not remain. `round` works on the interest of each year. */
export function loanByInstalment(loan: number, ratePct: number, instalment: number, years: number, round: (x: number) => number = (x) => x): LoanYear[] {
  const rows: LoanYear[] = [];
  let opening = loan;
  for (let y = 1; y <= years; y++) {
    const last = y === years;
    const interest = last ? instalment - opening : round((opening * ratePct) / 100);
    const principal = last ? opening : instalment - interest;
    rows.push({ opening, interest, principal, paid: instalment, closing: opening - principal });
    opening -= principal;
  }
  return rows;
}
/** A loan paid back in equal parts, with interest on what is still owed. */
export function loanInEqualParts(loan: number, ratePct: number, years: number): LoanYear[] {
  const principal = loan / years;
  return Array.from({ length: years }, (_, i) => {
    const opening = loan - principal * i;
    const interest = (opening * ratePct) / 100;
    return { opening, interest, principal, paid: principal + interest, closing: opening - principal };
  });
}

/** Depreciation on the written down value, year by year. */
export function writtenDown(cost: number, pct: number, years: number): number[] {
  let left = cost;
  return Array.from({ length: years }, () => {
    const d = (left * pct) / 100;
    left -= d;
    return d;
  });
}

/** Cost of owning in money of today: price less tax saved by depreciation, less what the asset brings at the end. */
export const costOfOwning = (p: { price: number; depreciation: readonly number[]; taxPct: number; factors: readonly number[]; end?: number }): number =>
  p.price - worth(p.depreciation.map((d) => (d * p.taxPct) / 100), p.factors) - (p.end ?? 0) * at(p.factors, p.depreciation.length - 1);

/** Net outflows of a borrower who buys: instalment less tax saved on interest and depreciation, and less the sale in the last year. */
export const outflowsOfBuying = (loan: readonly LoanYear[], depreciation: readonly number[], taxPct: number, end = 0): number[] =>
  loan.map((y, i) => y.paid - ((y.interest + at(depreciation, i)) * taxPct) / 100 - (i === loan.length - 1 ? end : 0));

/** Level rent whose value after tax is `cost`. `annuity` is the factor for all rents; tax is saved on the day of the rent. */
export const rentFor = (cost: number, annuity: number, taxPct = 0): number => cost / (annuity * (1 - taxPct / 100));

/** Level rent paid at the start of each year while tax is settled at its end. */
export const rentInAdvance = (cost: number, factors: readonly number[], taxPct = 0): number =>
  cost / (1 + sum(factors.slice(0, -1)) - (taxPct / 100) * sum(factors));

/** First rent of a plan in which the rents stand in a fixed proportion to the first: [1, 1.1, 1.21], [4, 3, 2, 1] or [0, 1, 1]. */
export const firstOfPattern = (cost: number, pattern: readonly number[], factors: readonly number[], taxPct = 0): number => cost / (worth(pattern, factors) * (1 - taxPct / 100));

/** Payment in the last year that completes fixed smaller rents. */
export const balloon = (cost: number, rents: readonly number[], factors: readonly number[]): number => (cost - worth(rents, factors)) / at(factors, rents.length);

/** The rate (percent) at which rents and residual value are worth the price. `advance`: rents come at the start of each year. */
export function hiddenRate(price: number, rents: readonly number[], residual = 0, advance = false): number {
  const value = (r: number) => {
    const g = 1 + r / 100;
    return rents.reduce((s, x, i) => s + x / g ** (advance ? i : i + 1), residual / g ** rents.length);
  };
  let [low, high] = [-50, 500];
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    if (value(mid) > price) low = mid;
    else high = mid;
  }
  return low;
}

/** Tax on a sale above the written-down value; minus if the sale makes a loss that saves tax. */
export const taxOnSale = (price: number, book: number, taxPct: number): number => ((price - book) * taxPct) / 100;
/** Cash that stays with the seller on the day of the sale, after tax and after paying back a loan on the asset. */
export const cashFromSale = (p: { price: number; book: number; taxPct: number; loan?: number }): number => p.price - taxOnSale(p.price, p.book, p.taxPct) - (p.loan ?? 0);
/**
 * What a sale and lease back gives up, in money of today: rents after tax, tax saved by the depreciation that would have come,
 * and the later sale after tax.
 */
export const givenUp = (p: { rents: readonly number[]; depreciation: readonly number[]; taxPct: number; factors: readonly number[]; end?: number }): number => {
  const keep = 1 - p.taxPct / 100;
  return worth(p.rents.map((r) => r * keep), p.factors) + worth(p.depreciation.map((d) => (d * p.taxPct) / 100), p.factors) + (p.end ?? 0) * keep * at(p.factors, p.rents.length - 1);
};
/** Yearly rise of a foreign currency at which a lease at `foreignPct` costs as much as one at `homePct`. */
export const riseThatEvensOut = (homePct: number, foreignPct: number): number => ((100 + homePct) / (100 + foreignPct) - 1) * 100;
