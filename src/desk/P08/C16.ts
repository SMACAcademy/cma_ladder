import type { DeskUnit } from '../types';
import { bothProfitsUnit } from './C16.bothProfits';
import { memoUnit, statementUnit } from './C16.statement';

/** C16 Reconciling costing and financial profit. */
export const units: readonly DeskUnit[] = [statementUnit, memoUnit, bothProfitsUnit];
