import type { DeskUnit } from '../types';
import { noLoanUnit } from './F11.noloan';
import { profitUnit } from './F11.profit';
import { tradingUnit } from './F11.trading';

/** F11 Statements built from ratios. */
export const units: readonly DeskUnit[] = [noLoanUnit, profitUnit, tradingUnit];
