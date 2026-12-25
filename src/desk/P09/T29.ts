/** Written units of T29: stock from a record of past needs, parts bought with a machine, rotable units on their round, and theory. */
import type { DeskUnit } from '../types';
import { onceUnit } from './T29.once';
import { recordUnit } from './T29.record';
import { roundUnit } from './T29.round';
import { theoryUnit } from './T29.theory';

export const units: readonly DeskUnit[] = [recordUnit, onceUnit, roundUnit, theoryUnit];
