/** Shared by the written questions of R08 to R10: borrowers, banks, rates in basis points and sums in crores. */
import { roundTo, toDecimals } from '@/engine/math/round';

export const FIRMS = ['Amaltas Textiles', 'Bakul Ceramics', 'Champak Foods', 'Deodar Furniture', 'Gulmohar Hotels', 'Kachnar Pharma', 'Mahua Beverages', 'Palash Cables', 'Parijat Glass', 'Shisham Motors', 'Tamal Shipping', 'Kaner Paints'] as const;
export const BANKS = ['Sthapana Bank', 'Mihira Bank', 'Uttarayan Bank', 'Samanvay Bank', 'Pushkarini Bank', 'Dakshina Bank'] as const;
export const CRORE = 1_00_00_000;
/** Basis points as a rate: 725 is '7.25%'. */
export const bps = (bp: number): string => `${toDecimals(roundTo(bp, 6) / 100, 2)}%`;
/** '₹ 40 crore', with up to two decimals. */
export const crores = (sum: number): string => `₹ ${roundTo(sum / CRORE, 2).toLocaleString('en-IN')} crore`;
/** 'reference rate + 0.40%' for a margin in basis points. */
export const overRef = (bp: number): string => (Math.round(bp) === 0 ? 'reference rate' : `reference rate ${bp < 0 ? '−' : '+'} ${bps(Math.abs(bp))}`);
export const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
export const f4 = (x: number): string => toDecimals(x, 4);
/** Interest in rupees on a sum, for a rate in basis points and days of a year of 365 days. */
export const daysOf = (sum: number, bp: number, days: number): number => (sum * bp * days) / 3_650_000;
/** Far enough from a half to be rounded without a doubt. */
export const firm = (x: number): boolean => Math.abs(Math.abs(x - Math.floor(x)) - 0.5) >= 0.03;
