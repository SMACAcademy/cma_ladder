/** Written units of S08: a matrix from a case, and the faults of a finished chart. */
import type { DeskUnit } from '../types';
import { criticUnit } from './S08.critic';
import { matrixUnit } from './S08.matrix';

export const units: readonly DeskUnit[] = [matrixUnit, criticUnit];
