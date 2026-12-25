/** Formula plans for shares beside a safe holding that earns nothing in between, and buying for a fixed sum. */
export interface Stage {
  price: number;
  /** Worth of the shares before the trade, the trade (+ bought, − sold), and both parts after it. */
  before: number;
  trade: number;
  shares: number;
  safe: number;
  total: number;
}
type Rule = (total: number, price: number, stage: number) => number;

/** Follows a plan over prices. `rule` gives the worth that the shares should have after each trade. */
export function follow(prices: readonly number[], total: number, rule: Rule): Stage[] {
  const out: Stage[] = [];
  let [shares, safe] = [0, total];
  prices.forEach((price, i) => {
    const last = prices[i - 1];
    const before = last === undefined ? 0 : (shares * price) / last;
    const sum = before + safe;
    const want = rule(sum, price, i);
    out.push({ price, before, trade: want - before, shares: want, safe: sum - want, total: sum });
    [shares, safe] = [want, sum - want];
  });
  return out;
}
/** Shares are brought back to the same worth in rupees. */
export const constantRupee = (prices: readonly number[], total: number, worth: number): Stage[] => follow(prices, total, () => worth);
/** Shares are brought back to the same part of the whole (in per cent). */
export const constantRatio = (prices: readonly number[], total: number, part: number): Stage[] => follow(prices, total, (sum) => (sum * part) / 100);
/** The part in shares hangs on the zone in which the price lies: the first zone whose upper end is not passed. */
export const variableRatio = (prices: readonly number[], total: number, zones: readonly { upTo: number; part: number }[]): Stage[] =>
  follow(prices, total, (sum, price) => (sum * partFor(price, zones)) / 100);
export const partFor = (price: number, zones: readonly { upTo: number; part: number }[]): number => zones.find((z) => price <= z.upTo)?.part ?? zones[zones.length - 1]?.part ?? 0;
export const buyAndHold = (prices: readonly number[], total: number, worth: number): number => total - worth + (worth * (prices[prices.length - 1] as number)) / (prices[0] as number);

/** The same sum at every price: units, and what one unit has cost on average. */
export function averaging(sum: number, prices: readonly number[]): { units: number; cost: number; plain: number } {
  const units = prices.reduce((s, p) => s + sum / p, 0);
  return { units, cost: (sum * prices.length) / units, plain: prices.reduce((a, b) => a + b, 0) / prices.length };
}
/** Units to buy today so that the average cost of the whole holding falls to `wanted`. */
export const unitsToAverage = (units: number, cost: number, price: number, wanted: number): number => (units * (cost - wanted)) / (wanted - price);
