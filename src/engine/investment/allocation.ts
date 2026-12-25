/** Dividing money between shares and safe assets: drift and rebalancing, three rules over a run of prices, and what costs do to a return. */

const tidy = (x: number): number => Math.round(x * 1e9) / 1e9;

/** What a mixture is worth by class after one period, each part with its own return in percent. */
export const grown = (parts: readonly number[], returns: readonly number[]): number[] => parts.map((p, i) => tidy(p * (1 + (returns[i] as number) / 100)));
/** Part of the first holding in the sum of all. */
export const partOfFirst = (parts: readonly number[]): number => (parts[0] as number) / parts.reduce((a, b) => a + b, 0);
/** Shares to buy (above nil) or to sell (below nil) to bring them back to `target` of the whole. */
export const tradeTo = (target: number, shares: number, rest: number): number => tidy(target * (shares + rest) - shares);
/** The move of share prices, in percent, that carries the weight of shares from `now` to `limit` while the rest stays as it is. */
export const moveToLimit = (now: number, limit: number): number => tidy(100 * ((limit * (1 - now)) / (now * (1 - limit)) - 1));

/** Money after one step: value before the trade, the trade in shares (+ bought, − sold), and both parts after it. */
export interface Step { total: number; trade: number; shares: number; safe: number }
type Rule = (total: number, shares: number) => number;

/** Walks through the moves of share prices (in percent). After each move the rule names the money that shall be in shares. */
function run(total: number, start: number, moves: readonly number[], rule: Rule, safeRate = 0): Step[] {
  const steps: Step[] = [{ total, trade: start, shares: start, safe: total - start }];
  let [shares, safe] = [start, total - start];
  for (const m of moves) {
    shares *= 1 + m / 100;
    safe *= 1 + safeRate / 100;
    const now = shares + safe;
    const wanted = rule(now, shares);
    const trade = wanted - shares;
    [shares, safe] = [wanted, now - wanted];
    steps.push({ total: tidy(now), trade: tidy(trade), shares: tidy(shares), safe: tidy(safe) });
  }
  return steps;
}

/** Buy once and never trade again. */
export const buyAndHold = (total: number, shares: number, moves: readonly number[], safeRate = 0): Step[] => run(total, shares, moves, (_, s) => s, safeRate);
/** Back to the same part in shares after every move. */
export const constantMix = (total: number, part: number, moves: readonly number[], safeRate = 0): Step[] => run(total, part * total, moves, (t) => part * t, safeRate);
/** Money in shares = multiple × (total − floor), never below nil and never more than the total. */
export const sharesByCushion = (total: number, floor: number, multiple: number): number => tidy(Math.min(total, Math.max(0, multiple * (total - floor))));
export const constantProportion = (total: number, floor: number, multiple: number, moves: readonly number[], safeRate = 0): Step[] =>
  run(total, sharesByCushion(total, floor, multiple), moves, (t) => sharesByCushion(t, floor, multiple), safeRate);
/** The sudden fall of shares, in percent, that uses up the whole cushion before anybody can trade. */
export const fallToFloor = (total: number, floor: number, shares: number): number => tidy((100 * (total - floor)) / shares);

/** Sum after `years` at a yearly return less a yearly cost, both in percent. */
export const afterCosts = (money: number, rate: number, cost: number, years: number): number => money * (1 + (rate - cost) / 100) ** years;
/** Return of the active investors as a group, if the market is made up of them and of those who hold the market itself. Before costs it is the market's own return. */
export const othersReturn = (group: number, partA: number, returnA: number): number => tidy((group - partA * returnA) / (1 - partA));
/** Extra return, before its own cost, that the satellites need so that the whole beats the index by `goal` after all costs. */
export const satelliteNeeds = (satellite: number, coreCost: number, satelliteCost: number, goal = 0): number => tidy((goal + (1 - satellite) * coreCost + satellite * satelliteCost) / satellite);
