/** Written units of S15: is this already a transformation, a digital strategy for a firm, and steps to a digital firm. */
import type { DeskUnit } from '../types';
import { pathUnit } from './S15.path';
import { planUnit } from './S15.plan';
import { stepsUnit } from './S15.steps';

export const units: readonly DeskUnit[] = [pathUnit, planUnit, stepsUnit];
