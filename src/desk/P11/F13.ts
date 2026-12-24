import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { basesUnit } from './F13.bases';
import { cashUnit } from './F13.cash';
import { wholeUnit } from './F13.whole';

/** F13 Fund flow statement. The first unit is a whole exam question of 14 marks. */
export const units: readonly DeskUnit[] = [wholeQuestion(wholeUnit), basesUnit, cashUnit];
