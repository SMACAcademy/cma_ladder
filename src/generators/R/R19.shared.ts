/** R19 shared pieces: a forward contract that has been running for a while, rates of the bank for several dates, sums that a customer gets or pays. */
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '../rng';
import { WORDS, drawQuote, grab, inr, moved, pickCcy, pickHouse, r4, stepOf, type Ccy, type House, type Quote } from './R18.shared';

export * from './R18.shared';

const MONEY = '(?:US \\$|A \\$|S \\$|€|£|CHF)';
/** The sum of foreign money printed after these words. */
export const fcAfter = (q: Pick<McqQuestion, 'prompt'>, words: string): number => grab(q as McqQuestion, new RegExp(`${words} ${MONEY} ([\\d,]*\\d)`));
export const monthsOf = (q: Pick<McqQuestion, 'prompt'>, re: RegExp): number => WORDS.indexOf(re.exec(q.prompt.text)?.[1] as (typeof WORDS)[number]);
export const later = (m: number): string => `${m} ${m === 1 ? 'month' : 'months'} forward`;
/** Rates in steps of a quarter of a hundredth. */
export const roundQ = (x: number): number => roundTo(Math.round(x / 0.0025) * 0.0025, 4);

export interface Deal {
  h: House;
  c: Ccy;
  /** The firm sells foreign money to the bank. */
  sells: boolean;
  n: number;
  spot: Quote;
  /** The rate agreed some months ago. */
  contract: number;
}
/** A contract whose rate lies between `lo` and `hi` per cent away from the spot rate of today, on either side. */
export function drawDeal(rng: Rng, lo = 0.6, hi = 4): Deal {
  const c = pickCcy(rng);
  const spot = drawQuote(rng, c);
  const sells = rng.bool();
  const away = (rng.pick([-1, 1]) * rng.int(Math.round(lo * 10), Math.round(hi * 10))) / 10;
  const from = sells ? spot.bid : spot.ask;
  return { h: pickHouse(rng), c, sells, n: rng.int(15, 90) * 4000, spot, contract: roundQ(from + stepOf(from, away)) };
}
/** Forward rates for the given months when the foreign money gains `yearly` per cent a year. */
export const ahead = (spot: Quote, yearly: number, months: number): Quote => moved(spot, stepOf(spot.bid, (yearly * months) / 12), 0.005 * months);
export const drift = (rng: Rng, lo = 12, hi = 48): number => (rng.pick([1, 1, -1]) * rng.int(lo, hi)) / 10;

/** 'has sold US $ 1,00,000 forward' */
export const did = (d: Deal, sum: string): string => (d.sells ? `sold ${sum} forward to its bank` : `bought ${sum} forward from its bank`);
/** 'The firm gets ₹ 12,000' or 'The firm pays ₹ 12,000'. */
export const cash = (x: number): string => `The firm ${x > 0 ? 'gets' : 'pays'} ${inr(Math.abs(x))}`;

export const AT_ONCE = 'The difference is settled on the day of the request, without discounting. There are no other charges.';
export const NO_CHARGES = 'There are no other charges.';
/** 'the weaving machine' and 'the cotton towels'. */
export const the = (goods: string): string => `the ${goods.replace(/^an? /, '')}`;
/** Four decimals with a true minus sign. */
export const s4 = (x: number): string => `${x < 0 ? '−' : ''}${r4(Math.abs(x))}`;
