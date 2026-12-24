import type { DeskUnit } from '../types';
import { dualUnit } from './T13.dual';
import { lastUnit } from './T13.last';
import { penaltyUnit } from './T13.penalty';
import { turnsUnit } from './T13.turns';

/** T13 The simplex method and the dual. */
export const units: readonly DeskUnit[] = [turnsUnit, lastUnit, dualUnit, penaltyUnit];
