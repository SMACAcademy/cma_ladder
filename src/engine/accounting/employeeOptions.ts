/** Employee stock options settled in shares: cost spread over the vesting period, graded vesting, exercise, and purchase schemes. */

export interface OptionYear {
  /** Cost to the end of this year, on the number now expected to vest. */
  cumulative: number;
  /** Charged in this year; negative when the cost to date falls. */
  charge: number;
}

/** `expected[i]` is the number of options expected to vest as seen at the end of year i + 1; the last one is the number that did vest. */
export function spreadOptionCost(value: number, vestingYears: number, expected: readonly number[]): OptionYear[] {
  let before = 0;
  return expected.map((n, i) => {
    const cumulative = (n * value * Math.min(i + 1, vestingYears)) / vestingYears;
    const charge = cumulative - before;
    before = cumulative;
    return { cumulative, charge };
  });
}

export interface VestingLot {
  options: number;
  /** Years from the grant to the day on which this lot vests. */
  years: number;
  value: number;
}

/** Graded vesting: each lot is a grant of its own, spread over its own period. The charge of each year, with no change in expectations. */
export function gradedCharges(lots: readonly VestingLot[]): number[] {
  const last = Math.max(...lots.map((l) => l.years));
  return Array.from({ length: last }, (_, i) => lots.reduce((sum, l) => sum + (i < l.years ? (l.options * l.value) / l.years : 0), 0));
}

/** The entry on exercise: debit bank and the options account, credit capital and premium. */
export function exerciseEntry(e: { options: number; price: number; value: number; face: number }): { bank: number; outstanding: number; capital: number; premium: number } {
  const bank = e.options * e.price;
  const outstanding = e.options * e.value;
  const capital = e.options * e.face;
  return { bank, outstanding, capital, premium: bank + outstanding - capital };
}

/** Shares sold to employees at once below fair value: the whole gap is a cost of the year. */
export function purchaseScheme(s: { shares: number; fair: number; price: number; face: number }): { bank: number; expense: number; capital: number; premium: number } {
  return { bank: s.shares * s.price, expense: s.shares * (s.fair - s.price), capital: s.shares * s.face, premium: s.shares * (s.fair - s.face) };
}
