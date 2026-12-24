import type { DeskUnit } from '../types';
import { choiceUnit } from './T09.choice';
import { compareUnit } from './T09.compare';
import { theoryUnit } from './T09.theory';

/** T09 Process design, selection and planning. */
export const units: readonly DeskUnit[] = [theoryUnit, choiceUnit, compareUnit];
