import type { DeskUnit } from '../types';
import { basesUnit } from './F13.bases';
import { cashUnit } from './F13.cash';
import { wholeUnit } from './F13.whole';

/** F13 Fund flow statement. */
export const units: readonly DeskUnit[] = [wholeUnit, basesUnit, cashUnit];
