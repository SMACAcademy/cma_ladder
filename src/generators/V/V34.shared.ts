/** V34 shared pieces: sums in crores, tax rates, debt beside equity in print, and the notes on debt and tax. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { bare, grab } from './V32.shared';

export * from './V32.shared';

export const SAFE = 'The debt carries no market risk, so its beta is 0.';
export const LASTING = 'The debt is a lasting sum, and interest saves tax. The debt carries no market risk, so its beta is 0.';
export const MARKET = 'All values are market values.';
/** '₹ 40 crore' */
export const cr = (x: number): string => `₹ ${bare(x, 2)} crore`;

export interface Peer { name: string; beta: number; debt: number; equity: number }
export const peersTable = (xs: readonly Peer[]): Table =>
  table(['Firm', 'Equity beta', 'Debt (₹ crore)', 'Equity (₹ crore)'], xs.map((x) => [x.name, String(x.beta), String(x.debt), String(x.equity)]));
export const readPeers = (q: Pick<McqQuestion, 'prompt'>): { beta: number; debt: number; equity: number }[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ beta: Number(r[1]), debt: Number(r[2]), equity: Number(r[3]) }));
/** The tax rate as a fraction. */
export const taxOf = (q: Pick<McqQuestion, 'prompt'>): number => grab(q as McqQuestion, /tax rate (?:of [a-z ]+ )?is (\d+)%/) / 100;
/** Two decimals at most. */
export const hundredths = (...xs: number[]): boolean => xs.every((x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7);
/** Debt and equity in crores that print without decimals. */
export const MIXES = [[20, 80], [30, 70], [40, 60], [50, 50], [30, 90], [40, 100], [60, 90], [80, 100], [60, 60], [30, 120], [45, 75], [90, 150]] as const;
