import type { DeskUnit } from '../types';
import { backUnit } from './A39.back';
import { hallUnit } from './A39.hall';
import { sheetUnit, yearUnit } from './A39.year';

/** A39 Not-for-profit organisations: all three statements. */
export const units: readonly DeskUnit[] = [yearUnit, backUnit, hallUnit, sheetUnit];
