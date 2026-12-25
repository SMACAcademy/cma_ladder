/**
 * Forward rates of currencies: points to outright rates, the fair forward rate from two interest rates, covered interest
 * arbitrage in both directions with two-way rates, and forwards with an option on the day. Quotations are those of
 * quotations.ts: the quoted currency is called home, the base currency foreign. Interest rates are in per cent a year;
 * `t` is the time as a part of a year. Results come back unrounded.
 */
import type { Quote } from './quotations';

/** Points in the order in which they are quoted: the smaller figure first means a premium of the base currency. */
export const atPremium = (points: Quote): boolean => points.bid < points.ask;
/** Outright quotation from spot and points; one point is `unit`. */
export function outright(spot: Quote, points: Quote, unit = 0.0001): Quote {
  const s = atPremium(points) ? unit : -unit;
  return { bid: spot.bid + s * points.bid, ask: spot.ask + s * points.ask };
}
/** Points for a day between two dates, on a straight line. */
export const between = (first: number, last: number, daysIn: number, daysAll: number): number => first + ((last - first) * daysIn) / daysAll;

/** What one unit becomes with simple interest. */
export const grown = (pct: number, t: number): number => 1 + (pct / 100) * t;
/** Forward rate at which lending at home and lending abroad bring the same. */
export const fairForward = (spot: number, homePct: number, foreignPct: number, t: number): number => (spot * grown(homePct, t)) / grown(foreignPct, t);
/** The same for whole years with yearly compounding. */
export const fairForwardYears = (spot: number, homePct: number, foreignPct: number, years: number): number => spot * ((1 + homePct / 100) / (1 + foreignPct / 100)) ** years;
/** Interest rate that is hidden in a forward rate, in per cent a year. */
export const impliedHome = (spot: number, forward: number, foreignPct: number, t: number): number => (((forward / spot) * grown(foreignPct, t) - 1) / t) * 100;
export const impliedForeign = (spot: number, forward: number, homePct: number, t: number): number => (((spot / forward) * grown(homePct, t) - 1) / t) * 100;

export interface Money {
  loan: number;
  deposit: number;
}
export interface CarryMarket {
  spot: Quote;
  forward: Quote;
  home: Money;
  foreign: Money;
  t: number;
}
/** Gain in home money on a loan of `sum` at home that is lent abroad and sold forward. Below nil: a loss. */
export const borrowHome = (sum: number, m: CarryMarket): number => (sum / m.spot.ask) * grown(m.foreign.deposit, m.t) * m.forward.bid - sum * grown(m.home.loan, m.t);
/** Gain in foreign money on a loan of `sum` abroad that is lent at home; the way back is bought forward. */
export const borrowAbroad = (sum: number, m: CarryMarket): number => (sum * m.spot.bid * grown(m.home.deposit, m.t)) / m.forward.ask - sum * grown(m.foreign.loan, m.t);
/** Neither way gains while the forward bid is not above `high` and the forward ask not below `low`. */
export const forwardBand = (m: Omit<CarryMarket, 'forward'>): { low: number; high: number } => ({
  low: (m.spot.bid * grown(m.home.deposit, m.t)) / grown(m.foreign.loan, m.t),
  high: (m.spot.ask * grown(m.home.loan, m.t)) / grown(m.foreign.deposit, m.t),
});

/** Rate for delivery on any day of a period: the bank takes the end of the period that is worse for the customer. */
export const optionPeriodRate = (first: Quote, last: Quote, bankBuys: boolean): number => (bankBuys ? Math.min(first.bid, last.bid) : Math.max(first.ask, last.ask));
