/** Written units of S12: a firm outgrows its structure, one business unit or two, and whether divisions should go. */
import type { DeskUnit } from '../types';
import { changeUnit } from './S12.change';
import { shapeUnit } from './S12.shape';
import { unitsUnit } from './S12.units';

export const units: readonly DeskUnit[] = [changeUnit, unitsUnit, shapeUnit];
