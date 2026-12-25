/** R01 shared pieces: trading firms and lenders, amounts in lakh with two decimals, and the levels of value at risk with their z values. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';

export * from '../F/F03.shared';
export { keyed, tidy } from '../K/K16.shared';

const DEALERS = ['Vajra Capital', 'Agastya Securities', 'Kaustubh Investments', 'Dhruva Capital', 'Mandakini Securities', 'Nakshatra Investments', 'Triveni Capital', 'Udayachal Securities'] as const;
export const pickDealer = (rng: Rng): string => rng.pick(DEALERS);
const LENDERS = ['Annapurna Bank', 'Sahakar Bank', 'Gokul Finance', 'Vindhya Bank', 'Kuber Finance', 'Palar Bank'] as const;
export const pickLender = (rng: Rng): string => rng.pick(LENDERS);

/** '₹ 12.34 lakh' */
export const lakh = (x: number, dp = 2): string => `₹ ${toDecimals(x, dp)} lakh`;
/** '₹ 12.5 lakh': no more decimals than needed. */
export const lakhs = (x: number, dp = 4): string => `₹ ${Number(toDecimals(x, dp))} lakh`;
export const LAKHS: OptionFormat = { dp: 2, text: (n) => lakh(n), roundingNote: 'Amounts in the options are rounded to two decimal places of a lakh.' };

/** Confidence level in percent and its z value, for losses on one side only. */
export const LEVELS = [[95, 1.65], [99, 2.33]] as const;
/** Days and their roots, as a question prints them. */
export const ROOTS = [[4, 2], [5, 2.236], [9, 3], [10, 3.162], [20, 4.472]] as const;
export const ONE_SIDE = 'Losses follow the normal curve, and the average daily result is taken as nil.';
export const zText = (level: number, z: number): string => `In ${level}% of all cases a normal variable lies above −${z} standard deviations.`;
