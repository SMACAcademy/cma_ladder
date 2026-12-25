/** Shared by the written questions of V07 to V09: signed figures, factor tables and sums of products. */
import { pvFactor } from '@/engine/finance/investment';
import { toDecimals } from '@/engine/math/round';
import { inr, num } from './kit';

export const LAKH = 1_00_000;
export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
/** Whole rupees, free of floating point dust. */
export const tidy = (x: number): number => Math.round(x * 1e6) / 1e6;
export const upTo = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
export const f3 = (rate: number, n: number): number => pvFactor(rate, n, 3);
export const d2 = (x: number): string => toDecimals(x, 2);
export const d3 = (x: number): string => toDecimals(x, 3);
/** ₹ 5,000 or −₹ 5,000. */
export const signed = (x: number): string => (x < 0 ? `−${inr(-x)}` : inr(x));
/** 5,000 or (5,000), for tables. */
export const bracket = (x: number): string => (x < 0 ? `(${num(-x)})` : num(x));
export const dot = (xs: readonly number[], ys: readonly number[]): number => tidy(xs.reduce((a, x, i) => a + x * at(ys, i), 0));
/** A rounded figure that would not change with a slightly different way of working. */
export const safeWhole = (x: number, room = 0.05): boolean => Math.abs((((x % 1) + 1) % 1) - 0.5) > room;
/** Reads "1,00,000", "(1,00,000)", "₹ 1,00,000" and "−₹ 1,00,000". */
export const readNum = (x: string): number => (/^[(−]/.test(x.trim().replace(/\*/g, '')) ? -1 : 1) * Number(x.replace(/[^\d.]/g, ''));
