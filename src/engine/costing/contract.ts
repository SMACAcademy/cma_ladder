/**
 * Contract costing arithmetic: notional profit, the share of it taken on a contract that is not
 * finished, estimated profit on a contract near its end, an escalation clause, and work in progress
 * in the balance sheet. Pure functions on exact figures; the caller rounds.
 *
 * The share taken is the long-used costing convention: nothing below a quarter of the contract price
 * certified, one-third of notional profit from a quarter to below a half, two-thirds from a half on,
 * and that share reduced by cash received ÷ work certified. A loss is always taken in full.
 */

function amount(name: string, n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${name} must be a finite amount of zero or more, got ${n}`);
  return n;
}

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}

/** Work certified at contract price + work uncertified at cost − cost of all work done. Negative for a loss. */
export const notionalProfit = (certified: number, uncertified: number, costToDate: number): number =>
  amount('work certified', certified) + amount('work uncertified', uncertified) - amount('cost to date', costToDate);

/** The parts of three of notional profit that may be taken: 0, 1 or 2 thirds. */
export function thirdsTaken(certified: number, price: number): 0 | 1 | 2 {
  const done = amount('work certified', certified) / above('contract price', price);
  return done < 0.25 ? 0 : done < 0.5 ? 1 : 2;
}

export interface ProfitCase {
  notional: number;
  certified: number;
  price: number;
  cash: number;
}

/** Profit to the Costing Profit and Loss Account by the convention, and what is held back in work in progress. */
export function profitTaken(p: ProfitCase): { taken: number; reserve: number } {
  if (p.notional <= 0) return { taken: p.notional, reserve: 0 };
  if (amount('cash received', p.cash) > above('work certified', p.certified)) throw new RangeError('cash received cannot exceed the work certified here');
  const taken = (p.notional * thirdsTaken(p.certified, p.price) * p.cash) / (3 * p.certified);
  return { taken, reserve: p.notional - taken };
}

export interface NearlyDone {
  price: number;
  costToDate: number;
  costToCome: number;
  certified: number;
  cash: number;
}

/** Estimated profit on the whole contract and the four usual ways to find the part of it that belongs to work so far. */
export function estimatedProfit(p: NearlyDone) {
  const totalCost = above('total cost', amount('cost to date', p.costToDate) + amount('cost to come', p.costToCome));
  const total = above('contract price', p.price) - totalCost;
  const cashShare = amount('cash received', p.cash) / above('work certified', p.certified);
  const byWork = (total * p.certified) / p.price;
  const byCost = (total * p.costToDate) / totalCost;
  return { totalCost, total, byWork, byWorkAndCash: byWork * cashShare, byCost, byCostAndCash: byCost * cashShare };
}

/**
 * Rise in the contract price for one kind of cost: `share`% of the rise in cost beyond the first `free`%, where
 * `spent` was paid at prices `rise`% above those of the contract date.
 */
export function escalation(spent: number, rise: number, free: number, share: number): number {
  const atOldPrices = (amount('cost', spent) * 100) / (100 + amount('rise', rise));
  return (Math.max(0, spent - (atOldPrices * (100 + amount('free rise', free))) / 100) * amount('share', share)) / 100;
}

/** Work in progress as an asset: certified and uncertified work, less profit held back, less cash received. */
export const contractWip = (certified: number, uncertified: number, reserve: number, cash: number): number =>
  amount('work certified', certified) + amount('work uncertified', uncertified) - amount('reserve', reserve) - amount('cash received', cash);
