import type { DeskUnit } from '../types';
import { fullUnit, quartersUnit } from './A56.claims';
import { lossUnit } from './A56.netLoss';

/** A56 Insurance claim for loss of profit. */
export const units: readonly DeskUnit[] = [fullUnit, quartersUnit, lossUnit];
