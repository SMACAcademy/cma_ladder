/** V10 to V12 shared pieces: money in lakh, projects with rights, trees whose chances come out even, and readers. */
import { neutralChance, type Moves } from '@/engine/investment/realOptions';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { tidy } from '../K/K16.shared';

export { at, dec, keyed, pct, tidy, twoMarks, whole } from '../K/K16.shared';
export { evenly } from '../K/K20.shared';
export { patiently, rowsOf } from '../K/K19.shared';

/** ₹ 22 lakh, ₹ 19.55 lakh or −₹ 4 lakh; rounded to two decimals. */
export function lakh(x: number): string {
  const r = roundTo(tidy(x), 2);
  return `${r < 0 ? '−' : ''}₹ ${Number.isInteger(r) ? Math.abs(r) : toDecimals(Math.abs(r), 2)} lakh`;
}
/** All options with two decimals, so that none looks odd beside the others. */
export const LAKHS: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2)} lakh`, roundingNote: 'Amounts in the options are rounded to two decimal places.' };
/** With its sign and two decimals, for options in words. */
export const lakh2 = (x: number): string => `${roundTo(tidy(x), 2) < 0 ? '−' : ''}₹ ${toDecimals(Math.abs(tidy(x)), 2)} lakh`;

type Q = Pick<McqQuestion, 'prompt'>;
/** Every amount in lakh in the text, with its sign, in order. */
export const lakhs = (q: Q): number[] => [...q.prompt.text.matchAll(/(−?)₹ (\d+(?:\.\d+)?) lakh/g)].map((m) => (m[1] === '−' ? -1 : 1) * Number(m[2]));

export interface Plant {
  firm: string;
  /** 'a biogas plant' */
  plan: string;
  /** 'add a second tank' */
  grow: string;
  /** 'close one of its lines' */
  shrink: string;
}
export const PLANTS: readonly Plant[] = [
  { firm: 'Urvara Biogas', plan: 'a biogas plant', grow: 'add a second tank', shrink: 'shut down one of its tanks' },
  { firm: 'Shikhara Cable Cars', plan: 'a cable car', grow: 'hang more cabins on the rope', shrink: 'run fewer cabins' },
  { firm: 'Jyotirmay Solar', plan: 'a solar park', grow: 'put panels on the next field', shrink: 'sell the panels on one field' },
  { firm: 'Megha Cold Chain', plan: 'a cold store', grow: 'add a second hall', shrink: 'let out one of its halls' },
  { firm: 'Taruvar Plywood', plan: 'a plywood mill', grow: 'add another press', shrink: 'sell one of its presses' },
  { firm: 'Sagarika Aqua', plan: 'a prawn hatchery', grow: 'add more tanks', shrink: 'give back part of the rented tanks' },
  { firm: 'Kshira Foods', plan: 'a milk powder plant', grow: 'add a second dryer', shrink: 'sell one of its dryers' },
  { firm: 'Nirmal Recycling', plan: 'a plant that recycles bottles', grow: 'add a second washing line', shrink: 'sell one of its washing lines' },
];
export const pickPlant = (rng: Rng): Plant => rng.pick(PLANTS);

/** Moves for one year whose risk-neutral chance has at most three decimals and is not extreme. */
export const MOVES: readonly Moves[] = [1.2, 1.25, 1.3, 1.4, 1.5, 1.6]
  .flatMap((up) => [0.5, 0.6, 0.7, 0.75, 0.8, 0.9].flatMap((down) => [4, 5, 6, 8, 10].map((ratePct) => ({ up, down, ratePct }))))
  .filter((m) => m.up - m.down >= 0.4)
  .filter((m) => {
    const q = neutralChance(m);
    return q >= 0.3 && q <= 0.7 && Math.abs(q * 1000 - Math.round(q * 1000)) < 1e-6;
  });

export interface Lot extends Moves {
  v: number;
  good: number;
  bad: number;
  q: number;
}
/** A project whose worth today and after a year are whole lakhs. */
export function pickLot(rng: Rng, from = 60, to = 200): Lot | null {
  const m = rng.pick(MOVES);
  const v = rng.step(from, to, 10);
  const [good, bad] = [tidy(v * m.up), tidy(v * m.down)];
  return Number.isInteger(good) && Number.isInteger(bad) ? { ...m, v, good, bad, q: tidy(neutralChance(m)) } : null;
}
export const q3 = (x: number): string => String(tidy(x));
/** The moves printed as worth now, good and bad case, and the rate. */
export const movesOf = (v: number, good: number, bad: number, ratePct: number): Moves => ({ up: good / v, down: bad / v, ratePct });
