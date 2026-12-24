/** Shared by the topics on consignment, joint venture and bills of Paper 6 (A36, A37, A35): the cast, goods, and small readers. */
import type { McqQuestion, Table } from '@/content/types';
import { invoicePrice, loadingIn, type LoadingBasis } from '@/engine/accounting/consignment';
import { money, rupees } from '../C/costing.shared';
import type { Rng } from '../rng';

export { twoMarks } from '../C/C10.shared';

const SENDERS = ['Triveni Traders', 'Bhadra Agencies', 'Koyna Enterprises', 'Mandovi Traders', 'Betwa Agencies', 'Palar Enterprises', 'Sabari Traders', 'Lohit Agencies', 'Gomti Enterprises', 'Manjira Traders'] as const;
const AGENTS = ['Anil', 'Bina', 'Chitra', 'Dinesh', 'Farida', 'Gautam', 'Harpreet', 'Isha', 'Jacob', 'Komal', 'Lalit', 'Mumtaz', 'Naveen', 'Pallavi', 'Ranjan', 'Salma', 'Tushar', 'Varsha'] as const;

export interface Pair {
  /** The consignor. */
  F: string;
  /** The consignee. */
  A: string;
}
export const pickPair = (rng: Rng): Pair => ({ F: rng.pick(SENDERS), A: rng.pick(AGENTS) });
/** `n` different people, in the order of the alphabet. */
export const agents = (rng: Rng, n: number): string[] => rng.shuffle(AGENTS).slice(0, n).sort();

/** Goods counted in pieces, with a believable cost each. */
export const PIECES = [
  { many: 'mixer grinders', one: 'mixer', low: 1200, high: 2400, by: 40 },
  { many: 'table fans', one: 'fan', low: 800, high: 1600, by: 40 },
  { many: 'pressure cookers', one: 'cooker', low: 600, high: 1200, by: 40 },
  { many: 'travel bags', one: 'bag', low: 600, high: 1400, by: 40 },
  { many: 'study lamps', one: 'lamp', low: 400, high: 800, by: 40 },
] as const;
/** Goods that dry up or leak, with a believable cost a litre or kilogram. */
export const LOOSE = [
  { name: 'groundnut oil', unit: 'litres', one: 'litre', low: 120, high: 180, how: 'by leakage' },
  { name: 'honey', unit: 'kg', one: 'kg', low: 180, high: 260, how: 'by leakage' },
  { name: 'dried ginger', unit: 'kg', one: 'kg', low: 150, high: 240, how: 'by drying' },
  { name: 'coffee beans', unit: 'kg', one: 'kg', low: 200, high: 300, how: 'by drying' },
  { name: 'floor varnish', unit: 'litres', one: 'litre', low: 140, high: 220, how: 'by evaporation' },
] as const;

export interface Load {
  pct: number;
  basis: LoadingBasis;
  /** '25% on cost' */
  text: string;
}
/** Loadings that leave whole rupees on costs in steps of 40. */
export const LOADS: readonly Load[] = [
  { pct: 25, basis: 'cost', text: '25% on cost' },
  { pct: 20, basis: 'cost', text: '20% on cost' },
  { pct: 20, basis: 'invoice', text: '20% on the invoice price' },
  { pct: 50, basis: 'cost', text: '50% on cost' },
];
export const invoiceOf = (cost: number, l: Load): number => invoicePrice(cost, l.pct, l.basis);
export const loadOf = (invoice: number, l: Load): number => loadingIn(invoice, l.pct, l.basis);
/** The loading taken on the wrong base. */
export const wrongLoadOf = (invoice: number, l: Load): number => loadingIn(invoice, l.pct, l.basis === 'cost' ? 'invoice' : 'cost');

/** The loading rule printed in a question, turned into the share of the invoice price that is loading. */
export function printedShare(q: Pick<McqQuestion, 'prompt' | 'conventions'>): number {
  const m = /(\d+)% on (cost|the invoice price)/.exec([q.prompt.text, ...q.conventions, ...(q.prompt.tables ?? []).flatMap((t) => t.rows.flat())].join(' '));
  const p = Number(m?.[1]);
  return m?.[2] === 'cost' ? p / (100 + p) : p / 100;
}

/** Labels and amounts, keyed by the same names. */
export const listOf = <K extends string>(labels: Readonly<Record<K, string>>, p: Readonly<Record<K, number>>, caption?: string): Table =>
  money((Object.keys(labels) as K[]).map((k): [string, number] => [labels[k], p[k]]), undefined, caption);

export const whole = (...xs: number[]): boolean => xs.every((x) => Number.isInteger(x));
/** '1,200 + 300' with the rupee sign in front of each. */
export const plus = (...xs: number[]): string => xs.map((x) => rupees(x)).join(' + ');
