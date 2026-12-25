import type { DeskUnit } from '../types';
import { backUnit, countUnit, plantUnit } from './U15.theory';

/** U15 Audit of inventory and of property, plant and equipment. */
export const units: readonly DeskUnit[] = [countUnit, backUnit, plantUnit];
