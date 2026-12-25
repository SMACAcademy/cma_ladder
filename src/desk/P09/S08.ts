/** Written units of S08: a matrix from a case, the faults of a finished chart, and the steps of the analysis with the limits of the tool. */
import type { DeskUnit } from '../types';
import { criticUnit } from './S08.critic';
import { matrixUnit } from './S08.matrix';
import { stepsUnit } from './S08.steps';

export const units: readonly DeskUnit[] = [matrixUnit, criticUnit, stepsUnit];
