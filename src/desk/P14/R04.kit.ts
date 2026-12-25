/** Shared by the written questions of R04 to R07: signed results in tables and sentences, and readers. */
import type { DeskSheet } from '../types';
import { inr, num } from './kit';

export { amount, grab, near, patient, plainCheck } from './V01.kit';
export { percentCheck } from '../P08/C22.kit';
export { sums, cellNumber } from './V10.kit';
export { nos, p2, pickLot, pickPerson, pickShare, rs, twoPeople } from '@/generators/R/R04.shared';

/** +1,200 or −1,200 or nil in a table. */
export const cell = (x: number): string => (x === 0 ? 'nil' : `${x < 0 ? '−' : '+'}${num(Math.abs(x))}`);
/** 'a gain of ₹ 1,200' */
export const way = (x: number): string => (x === 0 ? 'neither gain nor loss' : `a ${x < 0 ? 'loss' : 'gain'} of ${inr(Math.abs(x))}`);
export const money = (x: number): string => `${x < 0 ? '−' : ''}${inr(Math.abs(x))}`;
export const bold = (s: string): string => `**${s}**`;
/** The rows of the table with this start of a caption, in the question. */
export const rowsIn = (s: DeskSheet, caption: string): string[][] => s.prompt.tables?.find((t) => t.caption?.startsWith(caption))?.rows ?? [];
export const plainNumber = (s: string | undefined): number => Number((/\d[\d,]*(?:\.\d+)?/.exec(s ?? '')?.[0] ?? 'NaN').replace(/,/g, ''));
