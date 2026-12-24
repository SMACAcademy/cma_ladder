/** Pieces shared by the written questions of A57 and A58: accounts with a column for each year, and the parties. */
import type { Table } from '@/content/types';
import { account, type Entry } from './kit';

export { statement as extract } from './A60.kit';
export { pickBuyer, pickGoods, pickSeller, the } from '@/generators/A/A57.shared';

export const YEARS = ['2023-24 ₹', '2024-25 ₹', '2025-26 ₹'] as const;
export const ENDS = ['31 March 2024', '31 March 2025', '31 March 2026'] as const;

/** 'an air compressor' becomes 'Air Compressor'. */
export const accountName = (goods: string): string => goods.replace(/^an? /, '').replace(/\b[a-z]/g, (c) => c.toUpperCase());

type Line = readonly [string, ...(number | null)[]];
/** A ledger account with a column for each year. Nil amounts are left blank, and lines with no amount are left out. */
export function yearly(caption: string, columns: readonly string[], debit: readonly Line[], credit: readonly Line[]): Table {
  const tidy = (side: readonly Line[]): Entry[] => side.map(([label, ...xs]) => [label, ...xs.map((x) => (x === 0 ? null : x))] as Entry).filter((e) => e.slice(1).some((x) => x !== null));
  return account(caption, columns, tidy(debit), tidy(credit));
}
