/** Written units of S09: four units placed from figures with their cash, the portfolio of a group in words, and the limits of the BCG matrix. */
import type { DeskUnit } from '../types';
import { limitsUnit } from './S09.limits';
import { matrixUnit } from './S09.matrix';
import { theoryUnit } from './S09.theory';

export const units: readonly DeskUnit[] = [matrixUnit, theoryUnit, limitsUnit];
