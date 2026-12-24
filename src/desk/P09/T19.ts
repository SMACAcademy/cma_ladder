/** Written units of T19: a line planned from its tasks, two ways to more output, two rules compared, and theory. */
import type { DeskUnit } from '../types';
import { fasterUnit } from './T19.faster';
import { planUnit, rulesUnit } from './T19.plans';
import { theoryUnit } from './T19.theory';

export const units: readonly DeskUnit[] = [planUnit, fasterUnit, rulesUnit, theoryUnit];
