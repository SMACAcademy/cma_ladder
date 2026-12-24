/** Written units of S12: a firm outgrows its structure, and one business unit or two. */
import type { DeskUnit } from '../types';
import { changeUnit } from './S12.change';
import { unitsUnit } from './S12.units';

export const units: readonly DeskUnit[] = [changeUnit, unitsUnit];
