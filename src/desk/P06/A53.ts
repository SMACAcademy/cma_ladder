import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { agreeUnit, betweenUnit } from './A53.accounts';
import { combinedUnit } from './A53.combined';
import { foreignUnit } from './A53.foreign';
import { incorporateUnit } from './A53.incorporate';
import { nonIntegralUnit } from './A53.nonIntegral';

/** A53 Independent branches and foreign branches. */
export const units: readonly DeskUnit[] = [agreeUnit, betweenUnit, wholeQuestion(incorporateUnit), wholeQuestion(combinedUnit), wholeQuestion(foreignUnit), wholeQuestion(nonIntegralUnit)];
