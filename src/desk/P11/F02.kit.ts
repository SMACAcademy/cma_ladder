/** Shared by the written questions of F02 and F03: factors to three decimals, read back by name, and the finance cast. */
import { fvAnnuity, growth } from '@/engine/finance/annuity';
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { roundTo } from '@/engine/math/round';
import type { Table } from '@/content/types';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { factorText } from './finance.kit';

export * from './finance.kit';

const COMPANIES = ['Aravalli Ltd', 'Barak Ltd', 'Chenab Ltd', 'Damodar Ltd', 'Gomati Ltd', 'Jhelum Ltd', 'Lohit Ltd', 'Manjira Ltd', 'Netravati Ltd', 'Sharavati Ltd'] as const;
export const pickCompany = (rng: Rng): string => rng.pick(COMPANIES);

export const pv = (rate: number, n: number): number => pvFactor(rate, n, 3);
export const pva = (rate: number, n: number): number => annuityFactor(rate, n, 3);
export const fv = (rate: number, n: number): number => roundTo(growth(rate, n), 3);
export const fva = (rate: number, n: number): number => roundTo(fvAnnuity(1, rate, n), 3);

export const factorTable = (rate: number, rows: readonly (readonly [string, number])[]): Table => ({ head: [`Factor at ${rate}%`, 'Value'], rows: rows.map(([l, f]) => [l, factorText(f)]) });
/** A factor of the printed table, found by a part of its name. */
export function factorNamed(s: DeskSheet, part: string): number {
  return Number(s.prompt.tables?.flatMap((t) => t.rows).find((r) => r[0]?.includes(part))?.[1] ?? 'NaN');
}
