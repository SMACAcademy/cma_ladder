/** R05 shared pieces: a small board of quotes that leaves no sure gain, and the named mixtures built from it. */
import { callValue, putValue } from '@/engine/investment/realOptions';
import { bought, breakEvens, extremes, netPremium, payOff, resultAt, share, written, type Leg } from '@/engine/markets/optionPayoff';
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Rng } from '../rng';
import { cellValue, rowsOf, rs } from './R04.shared';

export interface Board { spot: number; strikes: [number, number, number]; calls: [number, number, number]; puts: [number, number, number]; gap: number }

/** Three exercise prices around the share price, with whole premiums from one volatility. Null if rounding would leave a sure gain. */
export function pickBoard(rng: Rng, from = 300, to = 900): Board | null {
  const spot = rng.step(from, to, 20);
  const gap = rng.pick(spot >= 600 ? [30, 40, 50] : [20, 30, 40]);
  const strikes: [number, number, number] = [spot - gap, spot, spot + gap];
  const base = { worth: spot, years: rng.pick([2, 3]) / 12, ratePct: rng.pick([6, 7, 8]), volatilityPct: rng.pick([24, 28, 32, 36]) };
  const calls = strikes.map((price) => Math.round(callValue({ ...base, price }))) as [number, number, number];
  const puts = strikes.map((price) => Math.round(putValue({ ...base, price }))) as [number, number, number];
  const bend = (p: readonly number[]) => (p[0] as number) - 2 * (p[1] as number) + (p[2] as number);
  if (bend(calls) < 2 || bend(puts) < 2 || calls[2] < 5 || puts[0] < 5 || calls[1] === puts[1]) return null;
  return { spot, strikes, calls, puts, gap };
}

export type Mix = 'straddle' | 'strangle' | 'strip' | 'strap' | 'bullCalls' | 'bullPuts' | 'bearCalls' | 'bearPuts' | 'butterfly' | 'collar';
export const NAME: Record<Mix, string> = {
  straddle: 'Straddle', strangle: 'Strangle', strip: 'Strip', strap: 'Strap', bullCalls: 'Bull spread with calls', bullPuts: 'Bull spread with puts',
  bearCalls: 'Bear spread with calls', bearPuts: 'Bear spread with puts', butterfly: 'Butterfly with calls', collar: 'Shares with a collar',
};
/** The mixture, bought, from the point of view of the one who sets it up. */
export function legsOf(m: Mix, b: Board): Leg[] {
  const [lo, mid, hi] = b.strikes;
  const [cl, cm, ch] = b.calls;
  const [pl, pm, ph] = b.puts;
  switch (m) {
    case 'straddle': return [bought('call', mid, cm), bought('put', mid, pm)];
    case 'strangle': return [bought('put', lo, pl), bought('call', hi, ch)];
    case 'strip': return [bought('call', mid, cm), bought('put', mid, pm, 2)];
    case 'strap': return [bought('call', mid, cm, 2), bought('put', mid, pm)];
    case 'bullCalls': return [bought('call', lo, cl), written('call', hi, ch)];
    case 'bullPuts': return [bought('put', lo, pl), written('put', hi, ph)];
    case 'bearCalls': return [written('call', lo, cl), bought('call', hi, ch)];
    case 'bearPuts': return [bought('put', hi, ph), written('put', lo, pl)];
    case 'butterfly': return [bought('call', lo, cl), written('call', mid, cm, 2), bought('call', hi, ch)];
    case 'collar': return [share(b.spot), bought('put', lo, pl), written('call', hi, ch)];
  }
}
export const turned = (legs: readonly Leg[]): Leg[] => legs.map((l) => ({ ...l, qty: -l.qty }));
/** The largest gain and loss over all prices, and the break-even prices. */
export const profile = (legs: readonly Leg[]) => ({ ...extremes(legs), even: breakEvens(legs) });
export { netPremium, payOff, resultAt };

export const quotes = (b: Board): Table => table(['Exercise price', 'Call', 'Put'], b.strikes.map((k, i) => [rs(k), rs(b.calls[i] as number), rs(b.puts[i] as number)]));
/** Exercise prices, calls and puts as printed. */
export const readBoard = (q: McqQuestion): Board => {
  const r = rowsOf(q).map((x) => x.map(cellValue)) as [number, number, number][];
  const col = (i: 0 | 1 | 2) => r.map((x) => x[i]) as [number, number, number];
  return { spot: cellValue(/costs (₹ [\d,]+) today/.exec(q.prompt.text)?.[1]), strikes: col(0), calls: col(1), puts: col(2), gap: (r[1]?.[0] ?? NaN) - (r[0]?.[0] ?? NaN) };
};
export const BOARD_NOTE = 'Prices and premiums are per share, and all options are European and end on the same day. Ignore interest on the premiums, tax and dealing costs.';
/** What a strip and a strap are, since books differ. */
export const STRIP = 'A strip is one call and two puts, a strap is two calls and one put, all with the same exercise price.';
