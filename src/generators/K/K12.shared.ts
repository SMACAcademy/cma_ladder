/** K12 and K13 shared pieces: goods that a firm prices, and readers of a printed table. */
import type { McqQuestion } from '@/content/types';

export interface Goods {
  one: string;
  many: string;
}
const g = (one: string, many: string): Goods => ({ one, many });
export const goods: readonly Goods[] = [
  g('table fan', 'table fans'),
  g('pressure cooker', 'pressure cookers'),
  g('study lamp', 'study lamps'),
  g('school bag', 'school bags'),
  g('rice cooker', 'rice cookers'),
  g('water filter', 'water filters'),
  g('folding chair', 'folding chairs'),
  g('wall clock', 'wall clocks'),
  g('steel almirah', 'steel almirahs'),
  g('cricket bat', 'cricket bats'),
];
export const num = (s: string | undefined): number => Number((s ?? '').replace(/[₹,\s]/g, ''));
export const rowsOf = (q: McqQuestion): string[][] => q.prompt.tables?.[0]?.rows ?? [];
