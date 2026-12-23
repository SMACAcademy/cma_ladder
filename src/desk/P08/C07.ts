import type { DeskUnit } from '../types';
import { abcUnit } from './C07.abc';
import { discountUnit } from './C07.discount';
import { levelsUnit } from './C07.levels';
import { theoryUnit } from './C07.theory';

/** C07 Material: buying, stock levels and order size. */
export const units: readonly DeskUnit[] = [levelsUnit, discountUnit, abcUnit, theoryUnit];
