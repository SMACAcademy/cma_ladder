/** R20 shared pieces: a company abroad with its balance sheet, the four methods in words, firms that sell in or against foreign money. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Item, Method, Sheet } from '@/engine/markets/translation';
import type { Rng } from '../rng';
import { readNumber } from '../shared/objective';
import { AUD, EUR, GBP, SGD, USD, plain, type Ccy } from './R18.shared';

export * from './R18.shared';

export const ABROAD: readonly (readonly [Ccy, readonly string[]])[] = [
  [USD, ['Texas', 'Ohio']], [EUR, ['Portugal', 'Austria']], [GBP, ['Wales', 'Scotland']], [SGD, ['Singapore']], [AUD, ['Queensland', 'Tasmania']],
];
const PARENTS = ['Kaustubh Paints', 'Padmini Appliances', 'Surabhi Foods', 'Trinetra Optics', 'Vajra Tools', 'Mandara Ceramics', 'Alaknanda Pumps', 'Dhanush Tyres', 'Kirana Biscuits', 'Shravani Fabrics'] as const;
export const pickParent = (rng: Rng): string => rng.pick(PARENTS);
export const pickAbroad = (rng: Rng): { c: Ccy; land: string } => { const [c, lands] = rng.pick(ABROAD); return { c, land: rng.pick(lands) }; };

export const NAMES: Record<Item, string> = { cash: 'Cash', debtors: 'Debtors', stock: 'Stock, at cost', plant: 'Plant, at cost', payables: 'Creditors', loan: 'Loan due in five years' };
export const METHOD: Record<Method, string> = { closing: 'closing rate method', nonCurrent: 'current and non-current method', monetary: 'monetary and non-monetary method', temporal: 'temporal method' };

/** Sums in thousands of foreign money, with owners' money left over. */
export function drawSheet(rng: Rng): Sheet | null {
  const s = { cash: rng.int(4, 20) * 10, debtors: rng.int(8, 36) * 10, stock: rng.int(10, 44) * 10, plant: rng.int(40, 110) * 10, payables: rng.int(6, 50) * 10, loan: rng.int(15, 90) * 10 };
  return s.cash + s.debtors + s.stock + s.plant - s.payables - s.loan >= 200 ? s : null;
}
/** Opening and closing rate in half rupees. */
export function drawRates(rng: Rng, c: Ccy): [number, number] {
  const old = rng.int(c.mid[0] * 2, c.mid[1] * 2) / 2;
  return [old, old + (rng.pick([-1, 1]) * rng.int(4, 18)) / 2];
}
export const sheetTable = (s: Sheet, c: Ccy, names: Partial<Record<Item, string>> = {}): Table =>
  table([`${c.sign} thousand`, 'Sum'], (Object.keys(NAMES) as Item[]).map((i) => [names[i] ?? NAMES[i], plain(s[i])]));
/** The sheet as printed, by the start of each label. */
export function readSheet(q: Pick<McqQuestion, 'prompt'>): Sheet {
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  const of = (label: string) => readNumber(rows.find((r) => r[0]?.startsWith(label))?.[1]);
  return { cash: of('Cash'), debtors: of('Debtors'), stock: of('Stock'), plant: of('Plant'), payables: of('Creditors'), loan: of('Loan') };
}
/** Rates of the text 'from ₹ 90.50 to ₹ 95.00'. */
export const ratesIn = (text: string): [number, number] => {
  const m = /from ₹ ([\d.]+\d) to ₹ ([\d.]+\d)/.exec(text);
  return [Number(m?.[1]), Number(m?.[2])];
};
