import type { DeskUnit } from '../types';
import { levelsUnit } from './C33.levels';
import { stockUnit, yearsUnit } from './C33.systems';

/** C33 Differential cost; marginal and absorption costing in depth. */
export const units: readonly DeskUnit[] = [yearsUnit, levelsUnit, stockUnit];
