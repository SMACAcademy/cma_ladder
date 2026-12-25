import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { budget } from './F26.budget';
import { band, lots } from './F26.models';

/** F26 Managing cash: motives and models. The third unit is a whole exam question of 14 marks. */
export const units: readonly DeskUnit[] = [lots, band, wholeQuestion(budget)];
