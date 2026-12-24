import type { DeskUnit } from '../types';
import { gapUnit } from './T14.gap';
import { profitUnit } from './T14.profit';
import { vogelUnit } from './T14.vogel';

/** T14 The transportation problem. */
export const units: readonly DeskUnit[] = [vogelUnit, gapUnit, profitUnit];
