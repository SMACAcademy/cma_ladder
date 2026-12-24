import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { noLoanUnit } from './F11.noloan';
import { profitUnit } from './F11.profit';
import { tradingUnit } from './F11.trading';

/** F11 Statements built from ratios. The second and third units are whole exam questions of 14 marks. */
export const units: readonly DeskUnit[] = [noLoanUnit, wholeQuestion(profitUnit), wholeQuestion(tradingUnit)];
