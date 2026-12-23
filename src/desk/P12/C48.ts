/** Written units of C48: a quotation for a repeat order, the learning rate from past months, and a contract priced on the wrong curve. */
import type { DeskUnit } from '../types';
import { contractUnit, historyUnit, quoteUnit } from './C48.curve';

export const units: readonly DeskUnit[] = [quoteUnit, historyUnit, contractUnit];
