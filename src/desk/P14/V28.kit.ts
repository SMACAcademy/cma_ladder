/** Shared by the written questions of V28 to V31: people and trusts, risks in percent squared, and tables read back as numbers. */
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { num } from './kit';

export { squareCheck } from '../P11/F03.kit';
export { grab, plainCheck, sum } from '../P11/finance.kit';
export { amount, near, patient } from '../P16/K16.kit';
export { agrees, inr, num, step, unitsFor } from './kit';
export { bare, rate } from '@/generators/F/F03.shared';
export { at, columnOf, percent, pickPerson, pickShares, plain, signedNumber } from '@/generators/V/V28.shared';

const TRUSTS = ['Prerana Trust', 'Shraddha Foundation', 'Vidyadeep Trust', 'Sanjeevani Trust', 'Akshar Foundation', 'Lokmitra Trust'] as const;
export const pickTrust = (rng: Rng): string => rng.pick(TRUSTS);
export const whole = (...xs: readonly number[]): boolean => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);
/** The root of a variance as a rate: '14.56%'. */
export const rootOf = (variance: number): string => `${Number(toDecimals(Math.sqrt(variance), 2))}%`;
/** Column `i` of printed table `t`, signs kept. */
export const cells = (s: DeskSheet, i: number, t = 0): number[] => (s.prompt.tables?.[t]?.rows ?? []).map((r) => Number((r[i] ?? 'x').replace('−', '-').replace(/[₹%,\s*]/g, '')));
export const answerTextOf = (s: DeskSheet): string => s.answer.map((p) => p.text).join('\n');
/** A whole number of percent squared with Indian grouping and a true minus sign: '1,207'. */
export const sq = (x: number): string => `${x < 0 ? '−' : ''}${num(Math.abs(roundTo(x, 0)))}`;
