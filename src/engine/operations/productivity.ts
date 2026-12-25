/**
 * Productivity: output for each unit of input, compared over time.
 *
 *   index:            100 × productivity now ÷ productivity in the base period
 *   all inputs:       value of output ÷ value of all inputs; over time, both at the prices of the base period
 *   more output:      from more hours at the old productivity, and from higher productivity in all hours now worked
 *   time of a piece:  machine and hand work follow each other; a rate that changes by a factor changes the time by its inverse
 */
export interface Period {
  output: number;
  hours: number;
}
const above = (x: number, what: string): number => {
  if (!(x > 0)) throw new RangeError(`${what} must be above zero`);
  return x;
};

export const productivity = (output: number, input: number): number => output / above(input, 'the input');

/** Index of labour productivity; the base period has 100. */
export const indexOf = (now: Period, base: Period): number => (100 * productivity(now.output, now.hours)) / above(productivity(base.output, base.hours), 'the base');

/** Σ quantity × price. */
export function valueOf(quantities: readonly number[], prices: readonly number[]): number {
  if (quantities.length !== prices.length) throw new RangeError('each quantity needs a price');
  return quantities.reduce((t, q, i) => t + q * (prices[i] as number), 0);
}

export interface Year {
  outputs: readonly number[];
  inputs: readonly number[];
}
/** Index of total productivity with outputs and inputs of both years at the prices of the base year. */
export function totalIndex(now: Year, base: Year, prices: { outputs: readonly number[]; inputs: readonly number[] }): number {
  const of = (y: Year) => productivity(valueOf(y.outputs, prices.outputs), valueOf(y.inputs, prices.inputs));
  return (100 * of(now)) / of(base);
}

/** Splits the change in output. Extra hours count at the old productivity, and the rest is due to the new one. */
export function sources(now: Period, base: Period): { fromHours: number; fromProductivity: number } {
  const old = productivity(base.output, base.hours);
  return { fromHours: (now.hours - base.hours) * old, fromProductivity: now.output - now.hours * old };
}

/** By which share productivity must rise if pay an hour rises by `pay` and labour cost of a unit may rise by `cost` (shares, 0.1 = 10%). */
export const riseNeeded = (pay: number, cost: number): number => (1 + pay) / above(1 + cost, 'the allowed cost') - 1;

/** Minutes for a piece if machine and worker act one after the other, at rates given as factors of today's (1 = unchanged). */
export const pieceTime = (machine: number, hand: number, rate: { machine?: number; hand?: number } = {}): number =>
  machine / above(rate.machine ?? 1, 'the rate') + hand / above(rate.hand ?? 1, 'the rate');
