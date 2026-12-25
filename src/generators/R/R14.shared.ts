/** R14 shared pieces: quotations against the dollar, triangles of three quotations, and how a round of deals is written down. */
import { crossProduct, crossQuotient, type Triangle } from '@/engine/markets/crossRates';
import type { Quote } from '@/engine/markets/quotations';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '../rng';
import { AUD, CHF, EUR, GBP, JPY, SGD, USD, base, drawQuote, r4, type Ccy } from './R13.shared';

export * from './R13.shared';

/** Currencies of which one unit is priced in US dollars, with their lowest and highest rate. */
const DOLLARS_FOR = [[GBP, 1.28, 1.36], [EUR, 1.08, 1.18], [AUD, 0.64, 0.68]] as const;
/** Currencies in which one US dollar is priced. */
const FOR_A_DOLLAR = [[SGD, 1.27, 1.33], [CHF, 0.79, 0.88], [JPY, 142, 158]] as const;

export interface Leg { c: Ccy; q: Quote }
/** A quotation with four decimals, about `wide` (per cent) wide. */
const legQuote = (rng: Rng, lo: number, hi: number, wide: readonly [number, number]): Quote => {
  const unit = lo > 100 ? 0.05 : 0.0005;
  const bid = roundTo(Math.round((lo + ((hi - lo) * rng.int(0, 1000)) / 1000) / unit) * unit, 4);
  const width = Math.max(2, Math.round((bid * rng.int(wide[0] * 100, wide[1] * 100)) / 10_000 / unit)) * unit;
  return { bid, ask: roundTo(bid + width, 4) };
};
/** US $ per £, € or A $. */
export const dollarsFor = (rng: Rng, wide: readonly [number, number] = [0.1, 0.25]): Leg => { const [c, lo, hi] = rng.pick(DOLLARS_FOR); return { c, q: legQuote(rng, lo, hi, wide) }; };
/** S $, CHF or ¥ per US $. */
export const forADollar = (rng: Rng, wide: readonly [number, number] = [0.1, 0.25]): Leg => { const [c, lo, hi] = rng.pick(FOR_A_DOLLAR); return { c, q: legQuote(rng, lo, hi, wide) }; };
export const mid = (q: Quote): number => (q.bid + q.ask) / 2;

export const round4 = (q: Quote): Quote => ({ bid: roundTo(q.bid, 4), ask: roundTo(q.ask, 4) });
/** 'bid 121.4350, ask 121.9025' */
export const pairText = (q: Quote): string => `bid ${r4(q.bid)}, ask ${r4(q.ask)}`;
/** Rupees for a unit of the currency of a leg, worked out through the dollar. */
export const throughDollar = (rupees: Quote, leg: Leg): Quote => (leg.c === GBP || leg.c === EUR || leg.c === AUD ? crossProduct(rupees, leg.q) : crossQuotient(rupees, leg.q, leg.c.per));

/** Rupees, dollars and pounds, euros or Australian dollars; the direct quotation lies `gapPct` away from the cross rate. */
export function drawTriangle(rng: Rng, gapPct: number, wide: readonly [number, number] = [0.04, 0.1]): Triangle & { c: Ccy } {
  const rupees = drawQuote(rng, USD, wide);
  const leg = dollarsFor(rng, wide);
  const x = crossProduct(rupees, leg.q);
  const middle = mid(x) * (1 + gapPct / 100);
  const half = Math.max(1, Math.round((middle * rng.int(wide[0] * 100, wide[1] * 100)) / 20_000 / 0.0125)) * 0.0125;
  const m = Math.round(middle / 0.0125) * 0.0125;
  return { c: leg.c, qPerV: rupees, vPerB: leg.q, qPerB: { bid: roundTo(m - half, 4), ask: roundTo(m + half, 4) } };
}

export const wayText = (way: 'third' | 'direct', c: Ccy): string => (way === 'third' ? `Rupees into US dollars, these into ${c.many}, these into rupees` : `Rupees into ${c.many}, these into US dollars, these into rupees`);
/** Says what each of several quotations gives. */
export const GIVES = (c: Ccy): string => `The quotations give the rupees for one US dollar, the US dollars for one ${c.one}, and the rupees for one ${c.one}. Bid and ask are the rates of the banks.`;
export const LEGS = (leg: Leg): string => (leg.q.bid < 5 && [GBP, EUR, AUD].includes(leg.c) ? `the US dollars for one ${leg.c.one}` : `the ${leg.c.many} for one US dollar`);
/** '₹ per ¥ 100' or '₹ per £' */
export const perUnit = (c: Ccy): string => `₹ per ${base(c)}`;
