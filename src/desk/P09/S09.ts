/** Written units of S09: four units placed from figures with their cash, and the portfolio of a group in words. */
import type { DeskUnit } from '../types';
import { matrixUnit } from './S09.matrix';
import { theoryUnit } from './S09.theory';

export const units: readonly DeskUnit[] = [matrixUnit, theoryUnit];
