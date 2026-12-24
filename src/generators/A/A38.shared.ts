/** Shared by the topics on final accounts of Paper 6 (A38 to A41): people in trade, and lists of balances. */
import type { Table } from '@/content/types';
import { money } from '../C/costing.shared';
import type { Rng } from '../rng';

export { twoMarks } from '../C/C10.shared';

const PEOPLE = ['Anita Rao', 'Farhan Qureshi', 'Kavya Nair', 'Rohit Sen', 'Meher Irani', 'Joseph Mathew', 'Harleen Gill', 'Tenzin Dorjee', 'Lalita Soren', 'Imran Shaikh', 'Devika Menon', 'Arjun Thapa'] as const;
/** A person in trade. The name says nothing of the goods. */
export const pickPerson = (rng: Rng): string => rng.pick(PEOPLE);

/** The figures of `p` beside their labels, in the order of the labels. */
export const lines = <K extends string>(labels: Readonly<Record<K, string>>, p: Readonly<Record<K, number>>, caption?: string, head?: [string, string]): Table =>
  money((Object.keys(labels) as K[]).map((k): [string, number] => [labels[k], p[k]]), head, caption);

/** Whole rupees, every one. */
export const whole = (...xs: number[]): boolean => xs.every(Number.isInteger);
