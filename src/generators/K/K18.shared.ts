/** K18 shared pieces: machines and their owners, factors as in a printed table, and readers. */
import { toDecimals } from '@/engine/math/round';
import { factorTable } from '@/engine/operations/replacement';
import { factorSum } from '@/engine/strategic/assetLife';
import type { Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';

export interface Asset {
  firm: string;
  /** 'a bottling line' */
  thing: string;
  /** 'bottling line' */
  one: string;
  /** Price in units of ₹ 10,000. */
  size: readonly number[];
}

export const ASSETS: readonly Asset[] = [
  { firm: 'Nimbu Drinks', thing: 'a bottling line', one: 'bottling line', size: [60, 80, 100] },
  { firm: 'Sanjeevani Clinic', thing: 'a scanner', one: 'scanner', size: [120, 150, 200] },
  { firm: 'Kachnar Dyeing', thing: 'a steam boiler', one: 'boiler', size: [40, 50, 60] },
  { firm: 'Bela Bakery', thing: 'a tunnel oven', one: 'oven', size: [30, 40, 50] },
  { firm: 'Setu Builders', thing: 'a tower crane', one: 'crane', size: [80, 100, 120] },
  { firm: 'Maitri Laundry', thing: 'an industrial washer', one: 'washer', size: [20, 30, 40] },
  { firm: 'Hariyali Dairy', thing: 'a milk cooler', one: 'milk cooler', size: [20, 25, 30] },
  { firm: 'Prerna Press', thing: 'an offset press', one: 'press', size: [60, 90, 100] },
];
export const pickAsset = (rng: Rng): Asset => rng.pick(ASSETS);

/** Factors for the end of years 1 to n, to three places. */
export const factorsAt = (rate: number, years: number): number[] => factorTable(rate, years);
/** Their sum, as a table of annuity factors made from them would show it. */
export const sumAt = (rate: number, years: number): number => Math.round(factorSum(factorsAt(rate, years), years) * 1000) / 1000;
export const f3 = (x: number): string => toDecimals(x, 3);

/** 'Year', 'Factor', 'Sum of the factors' for years 1 to n. */
export const factorSheet = (rate: number, years: number): Table =>
  table(['Year', `Factor at ${rate}%`, 'Sum of factors up to this year'], factorsAt(rate, years).map((f, i) => [`Year ${i + 1}`, f3(f), f3(sumAt(rate, i + 1))]));

export const YEAR_END = 'Yearly costs are paid at the end of each year.';
export const NO_TAX = 'Ignore tax and inflation.';
