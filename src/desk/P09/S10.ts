/** Written units of S10: the steps of strategic planning in a firm, and biases in a board meeting. */
import type { DeskUnit } from '../types';
import { decisionsUnit } from './S10.decisions';
import { stepsUnit } from './S10.steps';

export const units: readonly DeskUnit[] = [stepsUnit, decisionsUnit];
