/** V15 shared pieces: sellers who lease back, users who lease from abroad, and the bank’s quotes for US dollars. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import { LESSORS, readNumber, table, type OptionFormat } from './V14.shared';

export * from './V14.shared';

export interface Seller { firm: string; one: string }
export const SELLERS: readonly Seller[] = [
  { firm: 'Hemavati Logistics', one: 'warehouse' },
  { firm: 'Udaigiri Foods', one: 'cold store' },
  { firm: 'Tungabhadra Cables', one: 'cable plant' },
  { firm: 'Pushkar Hospitals', one: 'scanner centre' },
  { firm: 'Revathi Shipping', one: 'river barge' },
  { firm: 'Bhairavi Studios', one: 'film studio' },
  { firm: 'Somnath Roadways', one: 'truck fleet' },
  { firm: 'Lalitha Ceramics', one: 'kiln hall' },
];
export const pickSale = (rng: Rng) => ({ ...rng.pick(SELLERS), buyer: rng.pick(LESSORS) });

const USERS_ABROAD: readonly Seller[] = [
  { firm: 'Akash Regional Air', one: 'turboprop aircraft' },
  { firm: 'Samudra Dredging', one: 'dredger' },
  { firm: 'Prabhat Drilling', one: 'drilling rig' },
  { firm: 'Nakshatra Imaging', one: 'scanner' },
  { firm: 'Konkan Ferries', one: 'fast ferry' },
  { firm: 'Kiran Telecast', one: 'broadcast van' },
];
const ABROAD = ['Larkfield Leasing', 'Quillstone Leasing', 'Tarnbrook Leasing', 'Fernhollow Leasing'] as const;
export const pickAbroad = (rng: Rng) => ({ ...rng.pick(USERS_ABROAD), lessor: rng.pick(ABROAD) });

/** 'US $ 1,20,000' is hard to read abroad, so dollars are grouped by thousands. */
export const usd = (n: number): string => `US $ ${Math.round(n).toLocaleString('en-US')}`;
export const PAIR = 'Rates are quoted as ₹ per US $. The bid is the price at which the bank buys dollars, the ask the price at which it sells them.';
export const quote = (bid: number, ask: number): Table => table(['Quote of the bank', 'Bid', 'Ask'], [['₹ per US $', toDecimals(bid, 2), toDecimals(ask, 2)]]);
/** Bid and ask with a spread of 20 to 60 paise. */
export function pickQuote(rng: Rng): { bid: number; ask: number } {
  const bid = rng.int(17_600, 19_200) / 200;
  return { bid: Math.round(bid * 100) / 100, ask: Math.round((bid + rng.int(4, 12) / 20) * 100) / 100 };
}
export const readQuote = (q: Pick<McqQuestion, 'prompt'>): [bid: number, ask: number] => {
  const r = q.prompt.tables?.find((t) => t.head[0] === 'Quote of the bank')?.rows[0] ?? [];
  return [readNumber(r[1]), readNumber(r[2])];
};
/** The dollar sum of the text. */
export const dollarsIn = (s: string): number => readNumber(/US \$ ([\d,]+)/.exec(s)?.[1]);

export const PERCENT_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Rates in the options are rounded to two decimal places.' };
export const GAIN_TAXED = 'The part of the price above the written-down value is taxed on the day of the sale.';
