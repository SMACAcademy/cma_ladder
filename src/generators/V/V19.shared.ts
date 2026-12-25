/** V19 shared pieces: dividends rounded as a written solution rounds them, factors at the required return, and conventions. */
import { roundTo } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { dec, factorText, factorsOf } from './V17.shared';

export * from './V17.shared';

export const to2 = (x: number): number => roundTo(x, 2);
/** Rates that the factors of the exercises use. */
export const REQUIRED = [12, 14, 15, 16] as const;
export const YEARLY = 'Dividends are paid once a year. The last one has just been paid, and the next comes in a year.';
export const TWO_PLACES = 'Take each dividend, and the price at the end of the years, to two decimal places. Use the factors given.';
/** Factors in one line: 'Factors at 14%: 0.877, 0.769, 0.675'. */
export const factorLine = (rate: number, years: number): string => `Present value factors at ${rate}% for years 1 to ${years}: ${factorsOf(rate, years).map((f) => factorText(f)).join(', ')}.`;
export const growthTable = (rates: readonly number[]): Table => ({ head: ['Year', 'Growth of the dividend'], rows: rates.map((g, i) => [String(i + 1), `${dec(g, g % 1 === 0 ? 0 : 1)}%`]) });
