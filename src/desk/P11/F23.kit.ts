/** Shared by the written questions on working capital (F22 to F27): companies, periods in words, and the statement helpers of Paper 8. */
import type { Checkpoint, DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { rupeeCheck as money } from '../P08/C22.kit';

export { grab, percentCheck, rate, statement, unitCheck, type Row } from '../P08/C22.kit';
export * from './kit';

const COMPANIES = ['Arunima Ltd', 'Bhargavi Ltd', 'Chitrakoot Ltd', 'Dhansiri Ltd', 'Indrayani Ltd', 'Kaveri Ltd', 'Mandakini Ltd', 'Rangit Ltd', 'Shipra Ltd', 'Tapti Ltd', 'Yamuna Ltd', 'Zuari Ltd'] as const;
export const pickCompany = (rng: Rng): string => rng.pick(COMPANIES);

/** '1 month', '2 months', 'half a month', '1½ months' */
export const months = (n: number): string => (n === 0.5 ? 'half a month' : n === 1 ? '1 month' : n % 1 === 0.5 ? `${Math.floor(n)}½ months` : `${n} months`);
/** The period printed beside a label, as a number of months. */
export function monthsAt(s: DeskSheet, label: string, col = 1): number {
  const cell = s.prompt.tables?.flatMap((t) => t.rows).find((r) => r[0] === label)?.[col] ?? '';
  if (/half a/.test(cell)) return 0.5;
  const m = /(\d+)(½)?/.exec(cell);
  return m ? Number(m[1]) + (m[2] ? 0.5 : 0) : NaN;
}

/** A figure that is neither money nor goods, such as days: its measure belongs in the label. */
export const plainCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});
/** The number that a pattern finds in the conventions. */
export const noted = (s: DeskSheet, re: RegExp): number => Number((re.exec(s.conventions.join('\n'))?.[1] ?? 'NaN').replace(/,/g, ''));
/** An amount that `clean` has shown to be whole, freed of the last traces of binary fractions. */
export const rupeeCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 1): Checkpoint => money(id, label, Math.round(value), look, fromOwn, tolerance);
