/** Figures that chart readers work out from past prices and volume: averages, oscillators, breadth, and what a trading rule leaves after its costs. Every function gives the exact value. */
const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Simple moving averages over `n` days: the first one belongs to day n. */
export const simpleAverages = (prices: readonly number[], n: number): number[] =>
  prices.slice(n - 1).map((_, i) => total(prices.slice(i, i + n)) / n);

/** Weight of the newest price in an exponential average that is named after `n` days. */
export const smoothing = (n: number): number => 2 / (n + 1);
export const nextExponential = (before: number, price: number, n: number): number => before + smoothing(n) * (price - before);
/** The exponential averages of the days in `prices`, from a known average of the day before. */
export function exponentialAverages(start: number, prices: readonly number[], n: number): number[] {
  let last = start;
  return prices.map((p) => (last = nextExponential(last, p, n)));
}

const moves = (closes: readonly number[]): number[] => closes.slice(1).map((c, i) => c - (closes[i] as number));
/** Sum of the rises and sum of the falls between closing prices. */
export const risesAndFalls = (closes: readonly number[]): { rises: number; falls: number } => {
  const m = moves(closes);
  return { rises: total(m.filter((x) => x > 0)), falls: -total(m.filter((x) => x < 0)) };
};
/** Relative strength index from an average gain and an average loss. */
export const strengthIndex = (gain: number, loss: number): number => (loss === 0 ? 100 : 100 - 100 / (1 + gain / loss));
/** Wilder's way to carry an average on by one day: the old average counts n − 1 times. */
export const smoothed = (before: number, today: number, n: number): number => (before * (n - 1) + today) / n;

/** Place of the last close between the lowest low and the highest high, in per cent. */
export const stochastic = (close: number, highs: readonly number[], lows: readonly number[]): number => {
  const low = Math.min(...lows);
  return ((close - low) / (Math.max(...highs) - low)) * 100;
};

/** Running total of volume: added on a day that closes higher, taken off on one that closes lower. */
export function onBalanceVolume(start: number, closes: readonly number[], volumes: readonly number[]): number {
  return moves(closes).reduce((sum, m, i) => sum + Math.sign(m) * (volumes[i + 1] as number), start);
}

/** Running total of shares that rose less shares that fell. */
export const breadthLine = (start: number, up: readonly number[], down: readonly number[]): number => start + total(up) - total(down);

/** Change, in per cent, of a share's price measured in units of an index. */
export const relativeChange = (sharePct: number, indexPct: number): number => ((1 + sharePct / 100) / (1 + indexPct / 100) - 1) * 100;

/** Where a head-and-shoulders top is said to lead: as far below the neckline as the head stood above it. */
export const measuredTarget = (head: number, neckline: number): number => neckline - (head - neckline);

/** Gain on one share from round trips at given prices, less a cost in per cent of each purchase and each sale. */
export const tradesNet = (trips: readonly (readonly [buy: number, sell: number])[], costPct: number): number =>
  total(trips.map(([b, s]) => s - b - ((s + b) * costPct) / 100));
