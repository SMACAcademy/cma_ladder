import type { DeskUnit } from '../types';
import { bothUnit, crewUnit, gangUnit } from './C26.labour';
import { theoryUnit } from './C26.theory';

/** C26 Labour variances. */
export const units: readonly DeskUnit[] = [crewUnit, gangUnit, bothUnit, theoryUnit];
