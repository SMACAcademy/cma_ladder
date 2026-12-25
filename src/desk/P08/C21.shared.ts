import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { inr, num, unitsFor } from './kit';

/** The written units of C21, numbered d1, d2, … */
export const unitOf = unitsFor('C21');

export const add = (xs: readonly number[]): number => xs.reduce((t, x) => t + x, 0);
export const line = (label: string, x: number, bold = false): string[] => (bold ? [`**${label}**`, `**${num(x)}**`] : [label, num(x)]);
export const head = (label: string): string[] => [`**${label}**`, ''];
/** A rate in rupees and paise. */
export const paise = (x: number): string => `₹ ${toDecimals(x, 2)}`;
/** A figure read from the prompt text. */
export const read = (text: string, re: RegExp): number => Number((re.exec(text)?.[1] ?? '').replace(/,/g, ''));
export const rows = (xs: readonly (readonly [string, number])[]): string[][] => xs.map(([l, x]) => [l, inr(x)]);
/** A multiple of `unit` near `base`, up to `spread` either way. */
export const near = (rng: Rng, base: number, spread: number, unit: number): number => unit * Math.round((base + spread * (2 * rng.next() - 1)) / unit);
