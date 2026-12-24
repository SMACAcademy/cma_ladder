import type { DeskUnit } from '../types';
import { progressUnit } from './T10.progress';
import { studyUnit } from './T10.study';
import { theoryUnit } from './T10.theory';

/** T10 Production planning and control. */
export const units: readonly DeskUnit[] = [theoryUnit, progressUnit, studyUnit];
