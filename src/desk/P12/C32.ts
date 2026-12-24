import type { DeskUnit } from '../types';
import { ownUnit, pathUnit } from './C32.mix';
import { stepsUnit } from './C32.steps';

/** C32 Break-even with several products, stepped costs and charts. */
export const units: readonly DeskUnit[] = [ownUnit, stepsUnit, pathUnit];
