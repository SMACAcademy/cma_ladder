/** Pieces shared by the written questions on underwriting: checkpoints in shares, and the statement of liability. */
import type { Table } from '@/content/types';
import type { Checkpoint } from '../types';
import { num } from './kit';

export { given, grab, inText, journal, money, pickCompany, statement } from '../P06/A60.kit';
export { BY_GROSS, COMPANY_FIRST, EXCESS, H, jointTable, pickJoint, pickUnderwriters, whole } from '@/generators/A/A72.shared';

/** A number of shares to be typed. */
export const shares = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label: `${label} (shares)`, unit: 'plain', value, tolerance: 0.4, look, ...(fromOwn ? { fromOwn } : {}),
});

/** A statement in shares with a column for each underwriter and one for the total. A line in bold is a result. */
export const perUnderwriter = (caption: string, names: readonly string[], lines: readonly (readonly [string, readonly number[]])[]): Table => ({
  caption,
  head: ['Particulars', ...names, 'Total'],
  rows: lines.map(([label, xs]) => {
    const show = (x: number) => (x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x));
    const all = [...xs, xs.reduce((a, b) => a + b, 0)].map(show);
    return [label, ...(label.startsWith('**') ? all.map((x) => `**${x}**`) : all)];
  }),
});
