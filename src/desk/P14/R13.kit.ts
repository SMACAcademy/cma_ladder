/** Shared by the written questions of R13 to R17: quotations as they are printed, amounts of foreign money to be typed in, and readers. */
import { quotesIn } from '@/generators/R/R13.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { plainCheck } from './V01.kit';

export { EUR, GBP, JPY, SGD, USD, drawQuote, fc, fc2, inRupees, inr, p2, pickBank, pickTrader, plain, quoteText, r2, r4, rs4, banks, tidy, whole, type Ccy, type Quote } from '@/generators/R/R13.shared';
export { amount, grab, near, patient, plainCheck, sign } from './V01.kit';
export { agrees, step, unitsFor } from './kit';

/** An amount of foreign money: the label names the currency. */
export const foreign = (id: string, label: string, sign: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => plainCheck(id, `${label}, in ${sign}`, value, look, fromOwn, tolerance);
/** A rate in per cent, typed in hundredths of a per cent. */
export const rateCheck = (id: string, label: string, pct: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = pct > 1.01 ? 1 : 0): Checkpoint =>
  plainCheck(id, `${label}, in hundredths of a per cent (1.25% is 125)`, Math.round(pct * 100 + 1e-7), look, fromOwn, tolerance);
/** A rate of exchange, typed without the decimal point. */
export const priceCheck = (id: string, label: string, rate: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 2): Checkpoint =>
  plainCheck(id, `${label}, times 10,000 (92.3025 is 923025)`, Math.round(rate * 10_000 + 1e-6), look, fromOwn, tolerance);
/** How a checkpoint of `priceCheck` or `rateCheck` appears in the answer. */
export const typed = (value: number): string => `(to be typed as ${value.toLocaleString('en-IN')})`;
export const quotesOf = (s: DeskSheet) => quotesIn(s.prompt.text);
/** '+80,000' or '−60,000' */
export const signed = (x: number): string => (x === 0 ? '0' : `${x > 0 ? '+' : '−'}${Math.abs(x).toLocaleString('en-IN')}`);
export const cellNumber = (x: string | undefined): number => Number((x ?? '').replace(/[₹$€£¥%US,\s*+]/g, '').replace('−', '-'));
export { AUD, CHF, aOne, patiently } from '@/generators/R/R13.shared';
