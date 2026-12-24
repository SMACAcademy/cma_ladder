import type { DeskUnit } from '../types';
import { levelsUnit } from './C38.levels';
import { threePrices, twoSystems } from './C38.profits';
import { theoryUnit } from './C38.theory';

/** C38 Transfer prices: methods and goal congruence. */
export const units: readonly DeskUnit[] = [threePrices, levelsUnit, twoSystems, theoryUnit];
