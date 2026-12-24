import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { approachesUnit } from './F29.approaches';
import { arbitrageUnit } from './F29.arbitrage';
import { taxedUnit } from './F29.taxed';

/** F29 Capital structure theories. The third unit is a whole exam question of 14 marks. */
export const units: readonly DeskUnit[] = [approachesUnit, arbitrageUnit, wholeQuestion(taxedUnit)];
