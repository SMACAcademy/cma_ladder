/**
 * Cross rates between two currencies through a third one, and the gain from two and from three places. Quotations are those
 * of quotations.ts. Results come back unrounded.
 */
import type { Quote } from './quotations';

/** Q per V times V per B gives Q per B: like goes with like. */
export const crossProduct = (qPerV: Quote, vPerB: Quote): Quote => ({ bid: qPerV.bid * vPerB.bid, ask: qPerV.ask * vPerB.ask });
/** Q per V divided by B per V gives Q per B (for `per` units of B): the bid goes with the ask. */
export const crossQuotient = (qPerV: Quote, bPerV: Quote, per = 1): Quote => ({ bid: (qPerV.bid / bPerV.ask) * per, ask: (qPerV.ask / bPerV.bid) * per });

/** Gain for one unit of the base currency, bought at one place and sold at another. Below nil: a loss. */
export const twoPointGain = (buyAt: Quote, sellAt: Quote): number => sellAt.bid - buyAt.ask;

/** The three quotations of a triangle: Q per V, V per B, and Q per B directly. */
export interface Triangle {
  qPerV: Quote;
  vPerB: Quote;
  qPerB: Quote;
}
/** What one unit of Q has become after the round Q, V, B, Q: V and B are bought at the asks, B is sold directly at the bid. */
export const viaThird = (t: Triangle): number => t.qPerB.bid / (t.qPerV.ask * t.vPerB.ask);
/** The same for the round Q, B, V, Q: B is bought directly at the ask, then sold through V at both bids. */
export const viaDirect = (t: Triangle): number => (t.vPerB.bid * t.qPerV.bid) / t.qPerB.ask;
/** 'third': buy B through V. 'direct': buy B directly. 'none': the spreads swallow the gap. */
export const bestWay = (t: Triangle): 'third' | 'direct' | 'none' => (viaThird(t) > 1 + 1e-9 ? 'third' : viaDirect(t) > 1 + 1e-9 ? 'direct' : 'none');
/** A direct quotation leaves no gain if it overlaps the cross quotation. */
export const overlaps = (direct: Quote, cross: Quote): boolean => direct.bid <= cross.ask && direct.ask >= cross.bid;
