/** R15 shared pieces: interest rates that suit a currency, points with their quotation, and the wording of the conventions. */
import type { Quote } from '@/engine/markets/quotations';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import { CHF, EUR, GBP, JPY, SGD, USD, r4, type Ccy } from './R13.shared';

export * from './R13.shared';

/** Yearly interest in per cent: lowest and highest. */
const RATES = new Map<Ccy, readonly [number, number]>([[USD, [3, 5]], [EUR, [1.6, 3]], [GBP, [3.4, 5]], [SGD, [1.4, 3]], [CHF, [0.4, 1.4]], [JPY, [0.4, 1.4]]]);
export const PAIRS: readonly Ccy[] = [USD, USD, EUR, GBP, SGD, CHF];
export const rateFor = (rng: Rng, c: Ccy, unit = 0.2): number => { const [a, b] = RATES.get(c) as readonly [number, number]; return roundTo(a + rng.int(0, Math.round((b - a) / unit)) * unit, 2); };
export const rupeeRate = (rng: Rng, unit = 0.2): number => roundTo(6 + rng.int(0, Math.round(3 / unit)) * unit, 2);

export const pct = (x: number): string => `${roundTo(x, 4).toLocaleString('en-IN', { maximumFractionDigits: 4 })}%`;
export const f6 = (x: number): string => toDecimals(x, 6);
export const monthsText = (m: number): string => (m === 1 ? 'one month' : `${m} months`);
export const SIMPLE = 'Interest rates are per cent a year. Interest is simple, and a month is a twelfth of a year.';
export const POINT = 'One point is 0.0001 of the quotation.';
export const pointsText = (p: Quote): string => `${p.bid.toLocaleString('en-IN')}/${p.ask.toLocaleString('en-IN')}`;
export const pairText = (q: Quote): string => `bid ${r4(q.bid)}, ask ${r4(q.ask)}`;
/** Points for a date, with the wider side last in absolute terms; `up` means a premium. */
export function drawPoints(rng: Rng, spot: number, months: number, up: boolean, yearly = 0): Quote {
  const y = yearly || rng.int(up ? 14 : 6, up ? 40 : 24) / 1000;
  const small = Math.round((spot * y * months) / 12 / 0.0025) * 25;
  const large = small + rng.int(2, 6) * 25 * Math.max(1, Math.round(months / 2));
  return up ? { bid: small, ask: large } : { bid: large, ask: small };
}
/** ₹ 92.3000 as a single rate. */
export const spotOf = (rng: Rng, c: Ccy): number => rng.int(c.mid[0] * 10, c.mid[1] * 10) / 10;
