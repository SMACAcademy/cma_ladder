/**
 * Two-way quotations of currencies: turning one round, spreads, premium and discount, days of delivery, and the two
 * positions of a bank. A quotation gives units of the quoted currency for one unit of the base currency; bid and ask are
 * those of the bank. Results come back unrounded.
 */
export interface Quote {
  bid: number;
  ask: number;
}

/** The same quotation seen from the other currency, for `per` units of it: the ask becomes the bid. */
export const turned = (q: Quote, per = 1): Quote => ({ bid: per / q.ask, ask: per / q.bid });
/** Spread in per cent of the ask. */
export const spreadPct = (q: Quote): number => ((q.ask - q.bid) / q.ask) * 100;
/** Share of the money that is lost when a sum is changed and at once changed back. */
export const roundTripPct = spreadPct;
/** What a customer gets for foreign money, and what it costs. */
export const getsFor = (amount: number, q: Quote): number => amount * q.bid;
export const paysFor = (amount: number, q: Quote): number => amount * q.ask;
/** Rates of a bank that puts its margin round a market quotation. */
export const withMargin = (q: Quote, marginPct: number): Quote => ({ bid: q.bid * (1 - marginPct / 100), ask: q.ask * (1 + marginPct / 100) });

/** Premium (above nil) or discount (below nil) of the base currency, in per cent a year of the spot rate. */
export const premiumPct = (spot: number, forward: number, months: number): number => ((forward - spot) / spot) * (12 / months) * 100;
/** The same move seen from the quoted currency. */
export const premiumOfQuoted = (spot: number, forward: number, months: number): number => ((spot - forward) / forward) * (12 / months) * 100;

const DAY = 86_400_000;
/** The n-th day after `from` on which both centres are open. Saturdays, Sundays and the days in `closed` do not count. */
export function openDayAfter(from: number, n: number, closed: readonly number[] = []): number {
  let [day, left] = [from, n];
  while (left > 0) {
    day += DAY;
    const w = new Date(day).getUTCDay();
    if (w !== 0 && w !== 6 && !closed.includes(day)) left -= 1;
  }
  return day;
}

/** What one deal does to the exchange position (a rate has been fixed) and to the cash position (the account abroad moves). */
export interface Move {
  amount: number;
  position: -1 | 0 | 1;
  cash: -1 | 0 | 1;
}
export function closingPositions(open: { position: number; cash: number }, moves: readonly Move[]): { position: number; cash: number } {
  return moves.reduce((s, m) => ({ position: s.position + m.position * m.amount, cash: s.cash + m.cash * m.amount }), open);
}
/** Deals that lead to both targets: value today for the cash, then forward for the rest. Above nil: buy; below nil: sell. */
export function squaring(now: { position: number; cash: number }, want: { position: number; cash: number }): { today: number; forward: number } {
  const today = want.cash - now.cash;
  return { today, forward: want.position - now.position - today };
}
/** Result of a day of dealing if what is left over is valued at the closing rate. */
export const dayResult = (bought: number, buyRate: number, sold: number, sellRate: number, closing: number): number => sold * sellRate - bought * buyRate + (bought - sold) * closing;
