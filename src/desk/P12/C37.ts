import type { DeskUnit } from '../types';
import { closingUnit } from './C37.closing';
import { expandUnit } from './C37.expand';
import { machineUnit } from './C37.machine';
import { theoryUnit } from './C37.theory';

/** C37 Replace, expand, shut down: choosing between plans. */
export const units: readonly DeskUnit[] = [machineUnit, expandUnit, closingUnit, theoryUnit];
