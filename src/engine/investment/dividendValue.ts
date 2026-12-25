/** A share valued by its dividends. Rates are in per cent; `round` lets a caller round each step as a written solution does. */
type Round = (x: number) => number;
const exact: Round = (x) => x;
const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** Present value factors 1 to n without rounding. */
export const plainFactors = (required: number, years: number): number[] => Array.from({ length: years }, (_, i) => (1 + required / 100) ** -(i + 1));

/** Dividends of a holding period and the price at its end, brought back to today. */
export const holdingValue = (dividends: readonly number[], endPrice: number, factors: readonly number[]): number =>
  total(dividends.map((d, i) => d * (factors[i] as number))) + endPrice * (factors[dividends.length - 1] as number);

/** Value one year before `next` is paid, if dividends grow at one rate for ever. The rate must lie below the required return. */
export function constantGrowth(next: number, required: number, growth: number): number {
  if (growth >= required) throw new RangeError('growth must be below the required return');
  return next / ((required - growth) / 100);
}

export interface Staged {
  dividends: number[];
  /** First dividend of the lasting growth. */
  next: number;
  /** Price at the end of the last stage year. */
  later: number;
  presentDividends: number;
  presentLater: number;
  value: number;
}
/** Dividends that grow by `rates` one after the other, then at `lasting` for ever. */
export function staged(last: number, rates: readonly number[], lasting: number, required: number, factors: readonly number[] = plainFactors(required, rates.length), round: Round = exact): Staged {
  let d = last;
  const dividends = rates.map((g) => (d = round(d * (1 + g / 100))));
  const next = round(d * (1 + lasting / 100));
  const later = round(constantGrowth(next, required, lasting));
  const presentDividends = round(total(dividends.map((x, i) => x * (factors[i] as number))));
  const presentLater = round(later * (factors[rates.length - 1] as number));
  return { dividends, next, later, presentDividends, presentLater, value: presentDividends + presentLater };
}

/** Growth falls in a straight line from `start` to `lasting` over 2 × `half` years. */
export const hModel = (last: number, start: number, lasting: number, half: number, required: number): number =>
  (last * (1 + lasting / 100 + (half * (start - lasting)) / 100)) / ((required - lasting) / 100);
/** Return that a price offers under the H-model. */
export const hModelReturn = (last: number, start: number, lasting: number, half: number, price: number): number =>
  ((last * (1 + lasting / 100 + (half * (start - lasting)) / 100)) / price) * 100 + lasting;

/** Return that a price offers: next dividend ÷ price + growth. */
export const offeredReturn = (next: number, price: number, growth: number): number => (next / price) * 100 + growth;
/** Lasting growth that a price takes for granted, when `last` has just been paid. */
export const impliedGrowth = (price: number, last: number, required: number): number => ((price * required - 100 * last) / (price + last));

/** Part of a price that rests on growth: price less the value of level earnings, all paid out. */
export const growthOpportunities = (price: number, nextEarnings: number, required: number): number => price - nextEarnings / (required / 100);
