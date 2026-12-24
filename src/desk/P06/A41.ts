import type { DeskUnit } from '../types';
import { shareUnit } from './A41.share';
import { theftUnit } from './A41.theft';
import { sheetUnit, totalsUnit } from './A41.totals';

/** A41 Incomplete records: building the final accounts. */
export const units: readonly DeskUnit[] = [totalsUnit, theftUnit, shareUnit, sheetUnit];
