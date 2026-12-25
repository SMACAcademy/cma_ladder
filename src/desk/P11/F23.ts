import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { fromTotals, fromUnits } from './F23.estimate';
import { twoShifts } from './F23.shifts';

/** F23 Estimating the working capital needed. */
export const units: readonly DeskUnit[] = [fromUnits, fromTotals, wholeQuestion(twoShifts)];
