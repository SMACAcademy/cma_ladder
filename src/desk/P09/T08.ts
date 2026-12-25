import type { DeskUnit } from '../types';
import { factorsUnit } from './T08.factors';
import { lifeUnit, thinkingUnit } from './T08.theory';

/** T08 Product design, product life cycle and design thinking. */
export const units: readonly DeskUnit[] = [thinkingUnit, lifeUnit, factorsUnit];
