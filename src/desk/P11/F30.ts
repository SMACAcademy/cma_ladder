import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { backwardsUnit } from './F30.backwards';
import { degreesUnit } from './F30.degrees';
import { plansUnit } from './F30.plans';

/** F30 Leverage and EBIT-EPS analysis. The third unit is a whole exam question of 14 marks. */
export const units: readonly DeskUnit[] = [degreesUnit, backwardsUnit, wholeQuestion(plansUnit)];
