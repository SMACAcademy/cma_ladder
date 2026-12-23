import type { DeskUnit } from '../types';
import { backUnit, mixUnit, stockUnit } from './C25.materials';
import { theoryUnit } from './C25.theory';

/** C25 Standard costing and material variances. */
export const units: readonly DeskUnit[] = [stockUnit, mixUnit, backUnit, theoryUnit];
