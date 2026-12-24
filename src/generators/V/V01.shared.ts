/** V01 to V03 shared pieces: firms with their goods and machines, factors as in a printed table, and conventions of a project. */
import { annuityFactor, pvFactors } from '@/engine/finance/investment';
import { roundTo } from '@/engine/math/round';
import type { Table } from '@/content/types';
import type { Rng } from '../rng';
import { factorText, yearsTable } from '../F/finance.shared';
import { keyed as withKey } from '../K/K16.shared';

export { at, dec, tidy, whole } from '../K/K16.shared';
export * from '../F/finance.shared';
/** The main mistake is any one of the first `among` slips. */
export const keyed = withKey;
/** Nearest whole rupee, halves up. */
export const near = (x: number): number => roundTo(x, 0);

export interface Launch {
  firm: string;
  /** 'solar lanterns' */
  make: string;
  /** What the firm sells already: 'battery lanterns'. */
  old: string;
}
export const LAUNCHES: readonly Launch[] = [
  { firm: 'Chandni Lamps', make: 'solar lanterns', old: 'battery lanterns' },
  { firm: 'Madhuban Foods', make: 'millet noodles', old: 'wheat noodles' },
  { firm: 'Girnar Footwear', make: 'running shoes', old: 'canvas shoes' },
  { firm: 'Sagarika Paints', make: 'washable paint', old: 'ordinary wall paint' },
  { firm: 'Prithvi Tiles', make: 'large floor tiles', old: 'small floor tiles' },
  { firm: 'Swarna Cookware', make: 'induction pans', old: 'steel pans' },
  { firm: 'Vanya Soaps', make: 'liquid handwash', old: 'bar soap' },
  { firm: 'Taranga Audio', make: 'wireless speakers', old: 'wired speakers' },
];
export const pickLaunch = (rng: Rng): Launch => rng.pick(LAUNCHES);

export interface Plant {
  firm: string;
  /** 'filling line' */
  one: string;
}
export const PLANTS: readonly Plant[] = [
  { firm: 'Kasturi Packers', one: 'filling line' },
  { firm: 'Hemlata Looms', one: 'power loom' },
  { firm: 'Vajra Forge', one: 'forging press' },
  { firm: 'Nilima Prints', one: 'printing press' },
  { firm: 'Dhanush Cables', one: 'wire drawing machine' },
  { firm: 'Ambika Mills', one: 'roller mill' },
  { firm: 'Sparsh Plastics', one: 'moulding machine' },
  { firm: 'Kiran Glass', one: 'cutting table' },
];
export const pickPlant = (rng: Rng): Plant => rng.pick(PLANTS);

export const RATES = [10, 12, 14, 15] as const;
/** Factors for the ends of years 1 to n, to three places. */
export const factorsOf = (rate: number, years: number): number[] => pvFactors(rate, years, 3);
/** Annuity factor, to three places. */
export const levelOf = (rate: number, years: number): number => annuityFactor(rate, years, 3);
/** Year and factor. */
export const factorTableOf = (rate: number, years: number): Table => yearsTable([[`Factor at ${rate}%`, factorsOf(rate, years).map((f) => factorText(f))]]);

export const PAY = 'Yearly flows come at the end of each year.';
export const NEAREST = 'Work to the nearest rupee.';
/** Printed annuity tables can differ from the sum of three-place factors by 0.001. */
export const ADD_FACTORS = 'For the annuity factor, add the factors of the table.';
export const TAX_NOW = 'Tax is paid at the end of the year to which it belongs.';
export const OTHER_PROFIT = 'The firm has other profits, so a loss or a deduction saves tax in the same year.';
