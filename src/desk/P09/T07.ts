import type { DeskUnit } from '../types';
import { machineUnit } from './T07.machine';
import { rhythmUnit } from './T07.rhythm';
import { setupUnit } from './T07.setup';
import { theoryUnit } from './T07.theory';

/** T07 Economic batch quantity. */
export const units: readonly DeskUnit[] = [rhythmUnit, setupUnit, machineUnit, theoryUnit];
