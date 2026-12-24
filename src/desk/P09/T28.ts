/** Written units of T28: the best age of a machine without and with interest, group against single replacement, and theory. */
import type { DeskUnit } from '../types';
import { ageUnit } from './T28.age';
import { groupUnit } from './T28.group';
import { interestUnit } from './T28.interest';
import { theoryUnit } from './T28.theory';

export const units: readonly DeskUnit[] = [ageUnit, interestUnit, groupUnit, theoryUnit];
