/** R07 shared pieces: terms of an option with clean logarithms and roots, printed tables of areas, and their readers. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { areaBelow } from '@/engine/investment/realOptions';
import { between } from '@/engine/markets/optionModels';
import type { OptionKind } from '@/engine/markets/optionPayoff';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { cellValue, dec, f4, grab, pickSpot, rs, tidy } from './R04.shared';

export const r4 = (x: number): number => roundTo(x, 4);
export const r2 = (x: number): number => roundTo(x, 2);
/** −0.0408 with a true minus sign and four decimals. */
export const s4 = (x: number): string => `${x < 0 ? '−' : ''}${f4(Math.abs(x))}`;
export const s2 = (x: number): string => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 2)}`;
/** In brackets if below nil. */
export const inBrackets = (x: number, show = s4): string => (x < 0 ? `(${show(x)})` : show(x));

export interface Terms {
  spot: number; strike: number; months: number; years: number; ratePct: number; vol: number;
  /** The share price that enters the logarithm: today's price, less dividends if there are any. */
  base: number;
  ln: number; root: number; spread: number; drift: number; top: number; d1: number; d2: number; factor: number;
}
/** All steps with four decimals, as a student writes them down. */
export function termsOf(spot: number, strike: number, months: number, ratePct: number, vol: number, base = spot, yieldPct = 0): Terms {
  const years = months / 12;
  const v = vol / 100;
  const [ln, root] = [r4(Math.log(base / strike)), r4(Math.sqrt(years))];
  const spread = r4(v * root);
  const drift = r4(((ratePct - yieldPct) / 100 + (v * v) / 2) * years);
  const top = r4(ln + drift);
  const d1 = r4(top / spread);
  return { spot, strike, months, years, ratePct, vol, base, ln, root, spread, drift, top, d1, d2: r4(d1 - spread), factor: r4(Math.exp((-ratePct / 100) * years)) };
}
/** A rounding that could go either way at two decimals. */
const edge = (x: number) => Math.abs((Math.abs(x) * 100) % 1 - 0.5) < 0.06;
const near = (a: number, b: number) => Math.abs(a - b) < 0.03;
export function pickTerms(rng: Rng, away: readonly number[] = [-40, -30, -20, -10, 10, 20, 30, 40]): Terms | null {
  const spot = pickSpot(rng, 200, 900);
  const t = termsOf(spot, spot + rng.pick(away), rng.pick([3, 6, 9, 12]), rng.pick([5, 6, 7, 8, 9, 10]), rng.pick([20, 25, 30, 35, 40]));
  return clean(t) ? t : null;
}
export const clean = (t: Terms): boolean => !(edge(t.d1) || edge(t.d2) || Math.abs(t.d1) < 0.03 || Math.abs(t.d2) < 0.03 || near(Math.abs(t.d1), Math.abs(t.d2)) || Math.abs(t.d1) > 1.6 || Math.abs(t.d2) > 1.6 || Math.abs(t.ln) < 0.004);

export const n4 = (z: number): number => r4(areaBelow(z));
export const AREAS = 'Areas under the normal curve';
export const LEFT_NOTE = 'The table gives the area to the left of z. For a z below nil use N(−z) = 1 − N(z).';
/** A table of areas for these z (above nil, two decimals), in order. */
export function areaTable(zs: readonly number[]): Table {
  const list = [...new Set(zs.map(r2))].filter((z) => z >= 0).sort((a, b) => a - b);
  return table(['z', 'N(z)'], list.map((z) => [toDecimals(z, 2), f4(n4(z))]), `${AREAS}, from the far left to z`);
}
/** The rows for two rounded z, with a neighbour of each. */
export const twoRows = (d1: number, d2: number): Table => areaTable([Math.abs(r2(d1)), Math.abs(r2(d2)), Math.abs(r2(d1)) + 0.1, Math.abs(r2(d2)) + 0.05]);
/** The neighbours of two z with four decimals. */
export const cage = (z: number): [number, number] => { const low = Math.floor(Math.abs(z) * 100 + 1e-9) / 100; return [low, r2(low + 0.01)]; };
export const fourRows = (d1: number, d2: number): Table => areaTable([...cage(d1), ...cage(d2)]);
/** N(z) on the straight line between two printed neighbours, to four decimals. */
export function smooth(z: number): number {
  const [low, high] = cage(z);
  const a = r4(between(Math.abs(z), low, n4(low), high, n4(high)));
  return z < 0 ? r4(1 - a) : a;
}
/** Whether the fourth decimal of the area between two rows is clear, not a tie. */
export function clear(z: number): boolean {
  const [low, high] = cage(z);
  const x = between(Math.abs(z), low, n4(low), high, n4(high)) * 1e4;
  return Math.abs((x % 1) - 0.5) > 0.04;
}
/** N(z) as read from a printed table, on the straight line if z lies between two rows. */
export function readArea(q: Pick<McqQuestion, 'prompt'>, z: number): number {
  const rows = (q.prompt.tables?.find((t) => t.caption?.startsWith(AREAS))?.rows ?? []).map((r) => [cellValue(r[0]), cellValue(r[1])] as const);
  const x = Math.abs(z);
  const exact = rows.find((r) => Math.abs(r[0] - x) < 1e-9);
  const low = [...rows].reverse().find((r) => r[0] < x);
  const high = rows.find((r) => r[0] > x);
  const a = exact ? exact[1] : low && high ? r4(between(x, low[0], low[1], high[0], high[1])) : NaN;
  return z < 0 ? r4(1 - a) : a;
}

export const STEPS4 = 'Keep four decimal places in every step.';
export const TWO = 'Work out d1 and d2 with four decimal places. Round each to two for the table.';
export const LINE = 'Work out d1 and d2 with four decimal places. Between two rows of the table, go along the straight line and keep four decimal places.';
export const NO_DIVIDEND = 'The Black-Scholes model is used. No dividend is due.';

export const lnText = (t: Terms, base = nosText(t.base)): string => `ln(${base} ÷ ${t.strike}) = ${s4(t.ln)}`;
export function nosText(x: number): string { return rs(x).replace('₹ ', ''); }
export const rootText = (t: Terms): string => (Number.isInteger(t.root) ? '' : `, √${dec(t.years, t.months % 6 === 0 ? 1 : 2)} = ${f4(t.root)}`);
export const factorText = (t: Terms): string => `₹ 1 due in ${t.months} months is worth ₹ ${f4(t.factor)} today`;
/** 'The volatility is 30% a year, the risk-free rate 8% a year, compounded continuously.' */
export const ratesText = (t: Terms): string => `The volatility is ${t.vol}% a year, the risk-free rate ${t.ratePct}% a year, compounded continuously.`;
export const optionText = (kind: OptionKind, t: Terms): string => `A European ${kind} with an exercise price of ${rs(t.strike)} ends in ${t.months} months.`;
export const halfText = (t: Terms, rate = `${tidy(t.ratePct / 100)}`): string => `(${rate} + ${tidy(t.vol / 100)}² ÷ 2) × ${t.years} = ${f4(t.drift)}`;
export const d1Steps = (t: Terms): { title: string; text: string }[] => [
  { title: 'Above the line', text: `${s4(t.ln)} + ${halfText(t)}, together ${s4(t.top)}` },
  { title: 'Below the line', text: `${tidy(t.vol / 100)} × ${Number.isInteger(t.root) ? '√1' : f4(t.root)} = ${f4(t.spread)}` },
  { title: 'd1 and d2', text: `d1 = ${s4(t.top)} ÷ ${f4(t.spread)} = ${s4(t.d1)}, d2 = ${s4(t.d1)} − ${f4(t.spread)} = ${s4(t.d2)}` },
];

export const PLAIN4: OptionFormat = { dp: 4, text: (n) => toDecimals(n, 4), roundingNote: 'Figures in the options have four decimal places.' };
export const PER_CENT: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Percentages in the options are rounded to two decimal places.' };

/** The terms printed in a question. */
export function readTerms(q: McqQuestion): Terms {
  const spot = grab(q, /costs ₹ ([\d,]+)/);
  const [strike, months] = [grab(q, /exercise price of ₹ ([\d,]+)/), grab(q, /ends in (\d+) months/)];
  return termsOf(spot, strike, months, grab(q, /risk-free rate (?:is )?(\d+)%/), grab(q, /volatility is (\d+)%/));
}
