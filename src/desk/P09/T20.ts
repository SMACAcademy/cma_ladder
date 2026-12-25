import type { DeskUnit } from '../types';
import { changeUnit } from './T20.change';
import { loopUnit } from './T20.loop';
import { theoryUnit } from './T20.theory';

/** T20 Lean operations and just in time. */
export const units: readonly DeskUnit[] = [theoryUnit, loopUnit, changeUnit];
