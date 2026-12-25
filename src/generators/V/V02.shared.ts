/** V02 shared pieces: firms with two rival plans, whole percentages, and flows from today on. */
import type { Table } from '@/content/types';
import type { Rng } from '../rng';
import { signedRupees, yearsTable, type OptionFormat } from './V01.shared';

export * from './V01.shared';

/** '14%'. */
export const PERCENT_0: OptionFormat = { dp: 0, text: (n) => `${n}%`, roundingNote: 'Rates in the options are rounded to whole per cents.' };

export interface Rivals {
  firm: string;
  /** What the two plans serve: 'a new depot'. */
  aim: string;
  /** The smaller or quicker plan, and the larger or slower one: 'Plan North'. */
  a: string;
  b: string;
}
export const RIVALS: readonly Rivals[] = [
  { firm: 'Alaknanda Freight', aim: 'its new depot', a: 'Plan Road', b: 'Plan Rail' },
  { firm: 'Bhairavi Hotels', aim: 'its plot at the lake', a: 'Plan Camp', b: 'Plan Lodge' },
  { firm: 'Chitrakoot Farms', aim: 'its river field', a: 'Plan Papaya', b: 'Plan Mango' },
  { firm: 'Devgiri Cinemas', aim: 'its old hall', a: 'Plan Stage', b: 'Plan Screen' },
  { firm: 'Ekdant Metals', aim: 'its spare yard', a: 'Plan Wire', b: 'Plan Sheet' },
  { firm: 'Falguni Textiles', aim: 'its top floor', a: 'Plan Print', b: 'Plan Weave' },
  { firm: 'Himalaya Springs', aim: 'its second well', a: 'Plan Can', b: 'Plan Bottle' },
];
export const pickRivals = (rng: Rng): Rivals => rng.pick(RIVALS);

/** Year 0 is today; minus figures carry a minus sign. */
export const flowsTable = (columns: readonly (readonly [string, readonly number[]])[], caption?: string): Table =>
  yearsTable(columns.map(([h, xs]) => [h, xs.map(signedRupees)] as const), 0, caption);
/** The sum in a cell such as '−₹ 4,500'. */
export const sumIn = (s: string | undefined): number => Number((s ?? '').replace(/[₹, ]/g, '').replace('−', '-'));
/** A column of a table of flows, with its signs. */
export function flowsIn(q: { prompt: { tables?: Table[] } }, head: string): number[] {
  const t = q.prompt.tables?.find((x) => x.head.includes(head));
  const i = t?.head.indexOf(head) ?? -1;
  return (t?.rows ?? []).map((r) => sumIn(r[i]));
}
export const TODAY = 'Year 0 is today. The flows of a year come at its end.';
/** `x`% of a sum in whole thousands. */
export const share = (base: number, x: number, unit = 1000): number => Math.round((base * x) / 100 / unit) * unit;
