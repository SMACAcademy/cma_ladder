/**
 * Choices from a payoff table. Rows are acts (what we may do), columns are events (what may happen).
 *
 *   maximin   the best of the worst payoffs        maximax   the best of the best payoffs
 *   Laplace   the best plain average               Hurwicz   the best of  a × best + (1 − a) × worst
 *   Savage    the smallest greatest regret, regret = best payoff of the event − payoff
 *   EMV       the best average weighed by probabilities
 *   EVPI      expected payoff with perfect information − best EMV = smallest expected regret
 *
 * Payoffs are profits. For a table of costs, pass `costs(table)` and turn the sign of the results.
 */
export type Payoffs = readonly (readonly number[])[];

function check(t: Payoffs): void {
  const width = t[0]?.length ?? 0;
  if (width === 0 || t.some((r) => r.length !== width || r.some((x) => !Number.isFinite(x)))) throw new RangeError('a payoff table needs equal rows of finite figures');
}
function shares(p: readonly number[], width: number): void {
  if (p.length !== width || p.some((x) => !(x >= 0)) || Math.abs(p.reduce((a, b) => a + b, 0) - 1) > 1e-9) throw new RangeError('probabilities must be one for each event and add up to 1');
}

/** The table of costs as payoffs. */
export const costs = (t: Payoffs): number[][] => t.map((r) => r.map((x) => -x));

export const worst = (t: Payoffs): number[] => { check(t); return t.map((r) => Math.min(...r)); };
export const best = (t: Payoffs): number[] => { check(t); return t.map((r) => Math.max(...r)); };
export const averages = (t: Payoffs): number[] => { check(t); return t.map((r) => r.reduce((a, b) => a + b, 0) / r.length); };

/** `optimism` is the weight of the best payoff, from 0 to 1. */
export function hurwicz(t: Payoffs, optimism: number): number[] {
  if (!(optimism >= 0 && optimism <= 1)) throw new RangeError(`the weight must lie between 0 and 1, got ${optimism}`);
  const [hi, lo] = [best(t), worst(t)];
  return hi.map((x, i) => optimism * x + (1 - optimism) * (lo[i] as number));
}

/** Best payoff of each event less each payoff. Never below nil. */
export function regrets(t: Payoffs): number[][] {
  check(t);
  const top = (t[0] as readonly number[]).map((_, j) => Math.max(...t.map((r) => r[j] as number)));
  return t.map((r) => r.map((x, j) => (top[j] as number) - x));
}
export const greatestRegret = (t: Payoffs): number[] => best(regrets(t));

export function expected(t: Payoffs, p: readonly number[]): number[] {
  check(t);
  shares(p, (t[0] as readonly number[]).length);
  return t.map((r) => r.reduce((a, x, j) => a + x * (p[j] as number), 0));
}
/** Average payoff if the event were always known before the act is chosen. */
export function withPerfectInformation(t: Payoffs, p: readonly number[]): number {
  check(t);
  shares(p, (t[0] as readonly number[]).length);
  return p.reduce((a, q, j) => a + q * Math.max(...t.map((r) => r[j] as number)), 0);
}
export const evpi = (t: Payoffs, p: readonly number[]): number => withPerfectInformation(t, p) - Math.max(...expected(t, p));

/** The row with the highest score, or −1 when two rows share it. */
export function winner(scores: readonly number[]): number {
  const top = Math.max(...scores);
  const at = scores.flatMap((x, i) => (Math.abs(x - top) < 1e-9 ? [i] : []));
  return at.length === 1 ? (at[0] as number) : -1;
}
/** The row with the lowest score, or −1 when two rows share it. */
export const lowest = (scores: readonly number[]): number => winner(scores.map((x) => -x));

/** Profit when `stock` is bought before demand is known. Unsold goods bring `salvage` each (below nil: a cost of removal). */
export function stockPayoff(p: { price: number; cost: number; salvage?: number; stock: number; demand: number }): number {
  const sold = Math.min(p.stock, p.demand);
  return sold * p.price + (p.stock - sold) * (p.salvage ?? 0) - p.stock * p.cost;
}

/** Expected value of one row of outcomes, and how far they spread around it. `variation` is the standard deviation as a percentage of the mean. */
export function spread(values: readonly number[], p: readonly number[]): { mean: number; variance: number; deviation: number; variation: number } {
  const mean = expected([values], p)[0] as number;
  const variance = values.reduce((a, x, i) => a + (p[i] as number) * (x - mean) ** 2, 0);
  const deviation = Math.sqrt(variance);
  return { mean, variance, deviation, variation: (100 * deviation) / mean };
}
