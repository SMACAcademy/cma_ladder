/**
 * Forwards and futures: the fair price by the cost of carry, what an arbitrage leaves, the value of an old contract,
 * and a margin account day by day. Rates are in percent a year, times in months unless said otherwise.
 */
/** What one rupee grows to: simple interest for a part of a year. */
export const growSimple = (ratePct: number, months: number): number => 1 + (ratePct * months) / 1200;
/** What one rupee grows to with continuous compounding. */
export const growContinuous = (ratePct: number, months: number): number => Math.exp((ratePct * months) / 1200);

/** Fair price from the cost of carry. `incomeNow` is the worth today of all income to the delivery, `growth` the factor of the whole time. */
export const fairPrice = (spot: number, growth: number, incomeNow = 0): number => (spot - incomeNow) * growth;

export type Arbitrage = { way: 'cash and carry' | 'reverse'; gain: number };
/** What is left at delivery if the futures price is not the fair one. `cost` is the cost of all deals, valued at delivery. */
export function arbitrage(futures: number, fair: number, cost = 0): Arbitrage | null {
  const gain = Math.abs(futures - fair) - cost;
  return gain <= 0 ? null : { way: futures > fair ? 'cash and carry' : 'reverse', gain };
}

/** Worth today of a contract to buy at `agreed`, if a new one is made at `now`. For the seller, turn the sign. */
export const oldContract = (now: number, agreed: number, growth: number): number => (now - agreed) / growth;

export type Side = 'long' | 'short';
export const result = (side: Side, from: number, to: number, units: number): number => (side === 'long' ? to - from : from - to) * units;

export interface MarginDay { price: number; change: number; before: number; call: number; after: number }
/** A margin account. If the balance falls below the maintenance margin, it is filled up to the initial margin at once. */
export function marginAccount(side: Side, start: number, prices: readonly number[], units: number, initial: number, maintenance: number): MarginDay[] {
  let [last, balance] = [start, initial];
  return prices.map((price) => {
    const change = result(side, last, price, units);
    const before = balance + change;
    const call = before < maintenance ? initial - before : 0;
    [last, balance] = [price, before + call];
    return { price, change, before, call, after: balance };
  });
}
/** Price at which the balance has fallen to the maintenance margin. */
export const callPrice = (side: Side, start: number, units: number, initial: number, maintenance: number): number => start + ((side === 'long' ? -1 : 1) * (initial - maintenance)) / units;
