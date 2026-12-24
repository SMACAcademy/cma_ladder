/**
 * This year's profit led back to last year's, with last year as the measure. Favourable is above zero.
 *
 * `change` is the change in the price level of a line in per cent, so that this year's figure at last year's prices is
 * now / (1 + change / 100). The sales give the change in volume: sales at last year's prices / last year's sales.
 *
 *   sales          price  = now - now at old prices        volume = now at old prices - last
 *   variable cost  price  = now at old prices - now        volume = last - last x volume      usage = last x volume - now at old prices
 *   fixed cost     price  = now at old prices - now        spending = last - now at old prices
 *
 * Pure functions on exact figures; the caller rounds.
 */
export interface YearLine {
  last: number;
  now: number;
  change: number;
}

const atOldPrices = ({ last, now, change }: YearLine): number => {
  if (!(last > 0) || !(now >= 0) || !(change > -100)) throw new RangeError(`a line needs a figure of last year above zero and a price level above zero, got ${last}, ${now}, ${change}`);
  return (100 * now) / (100 + change);
};
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

export function yearOnYear({ sales, variable, fixed }: { sales: YearLine; variable: readonly YearLine[]; fixed: readonly YearLine[] }) {
  const old = atOldPrices(sales);
  const volume = old / sales.last;
  const variableLines = variable.map((l) => {
    const at = atOldPrices(l);
    const allowed = (l.last * old) / sales.last;
    return { volume: l.last - allowed, price: at - l.now, usage: allowed - at };
  });
  const fixedLines = fixed.map((l) => ({ price: atOldPrices(l) - l.now, spending: l.last - atOldPrices(l) }));
  const profit = (year: 'last' | 'now') => sales[year] - total([...variable, ...fixed].map((l) => l[year]));
  return {
    /** Output of this year for each unit of last year's output. */
    volume,
    sales: { price: sales.now - old, volume: old - sales.last },
    variable: variableLines,
    fixed: fixedLines,
    profitLast: profit('last'),
    profitNow: profit('now'),
    /** What the change in volume did to the profit: last year's contribution x the change in volume. */
    volumeEffect: old - sales.last + total(variableLines.map((l) => l.volume)),
  };
}
