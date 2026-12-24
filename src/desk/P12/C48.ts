/** Written units of C48: a quotation for a repeat order, the learning rate from past months, a contract priced on the wrong curve, and two orders costed with the index. */
import type { DeskUnit } from '../types';
import { contractUnit, historyUnit, ordersUnit, quoteUnit } from './C48.curve';

export const units: readonly DeskUnit[] = [quoteUnit, historyUnit, contractUnit, ordersUnit];
