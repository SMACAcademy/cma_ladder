/**
 * A forward contract between a bank and its customer that is not simply fulfilled: early delivery, cancellation, extension.
 * Rates are rupees for one unit of foreign money, as the bank quotes them: it buys at `bid` and sells at `ask`.
 * `sells` says that the customer sells foreign money to the bank. Results come back unrounded, for one unit unless said otherwise.
 */
export interface TwoWay {
  bid: number;
  ask: number;
}

/** The rate at which the customer deals. */
export const dealt = (sells: boolean, q: TwoWay): number => (sells ? q.bid : q.ask);
/** The rate of the opposite deal, which closes the contract. */
export const closedAt = (sells: boolean, q: TwoWay): number => (sells ? q.ask : q.bid);

/** Above nil: the customer gets it. `q` holds the rates for the time that is left until the due date (spot on the due date). */
export const cancelled = (sells: boolean, contract: number, q: TwoWay): number => (sells ? contract - q.ask : q.bid - contract);

/** One rate for a period within which the customer may choose the day: the rate for the day that is worst for the bank. */
export const periodRate = (sells: boolean, quotes: readonly TwoWay[]): number =>
  sells ? Math.min(...quotes.map((q) => q.bid)) : Math.max(...quotes.map((q) => q.ask));

/** The swap of the bank after early delivery: above nil, it costs the bank money, and the customer bears it. */
export const swapLoss = (sells: boolean, spot: TwoWay, rest: TwoWay): number => (sells ? rest.ask - spot.bid : spot.ask - rest.bid);
/** Money that the bank lays out until the due date: contract rate against spot rate. Below nil: money comes in. */
export const outlay = (sells: boolean, contract: number, spot: TwoWay): number => (sells ? contract - spot.bid : spot.ask - contract);

export interface Early {
  swap: number;
  outlay: number;
  interest: number;
  /** What the customer gets (as a seller) or pays (as a buyer) for one unit on the day of early delivery. */
  net: number;
}
export function earlyDelivery(p: { sells: boolean; contract: number; spot: TwoWay; rest: TwoWay; ratePct: number; months: number }): Early {
  const [swap, laid] = [swapLoss(p.sells, p.spot, p.rest), outlay(p.sells, p.contract, p.spot)];
  const interest = (laid * p.ratePct * p.months) / 1200;
  return { swap, outlay: laid, interest, net: p.contract + (p.sells ? -1 : 1) * (swap + interest) };
}

/** Extension on the due date: the old contract is closed at spot, and a new one is made. `all`: rupees of both days together. */
export function extended(p: { sells: boolean; contract: number; spot: TwoWay; next: TwoWay }): { difference: number; rate: number; all: number } {
  const difference = cancelled(p.sells, p.contract, p.spot);
  const rate = dealt(p.sells, p.next);
  return { difference, rate, all: rate + (p.sells ? difference : -difference) };
}

/** An overdue contract that the bank closes on its own: a loss is charged, a gain is kept back, and the swap for the days in between comes on top. */
export const overdue = (p: { sells: boolean; contract: number; spot: TwoWay; swap: number }): number => Math.max(0, -cancelled(p.sells, p.contract, p.spot)) + p.swap;
