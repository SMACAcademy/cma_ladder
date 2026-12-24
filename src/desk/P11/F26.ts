import type { DeskUnit } from '../types';
import { budget } from './F26.budget';
import { band, lots } from './F26.models';

/** F26 Managing cash: motives and models. */
export const units: readonly DeskUnit[] = [lots, band, budget];
