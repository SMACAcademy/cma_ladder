import type { DeskUnit } from '../types';
import { allUnit, backUnit, twoUnit } from './C40.overheads';

/** C40 Variable overhead variances. */
export const units: readonly DeskUnit[] = [allUnit, twoUnit, backUnit];
