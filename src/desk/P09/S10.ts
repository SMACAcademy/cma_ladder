/** Written units of S10: the steps of strategic planning in a firm, biases in a board meeting, and the sources of critical success factors. */
import type { DeskUnit } from '../types';
import { decisionsUnit } from './S10.decisions';
import { factorsUnit } from './S10.factors';
import { stepsUnit } from './S10.steps';

export const units: readonly DeskUnit[] = [stepsUnit, decisionsUnit, factorsUnit];
