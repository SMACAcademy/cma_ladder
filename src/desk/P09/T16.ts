/** Written units of T16: the best order on two and on three machines, two priority rules compared, and theory. */
import type { DeskUnit } from '../types';
import { threeUnit, twoUnit } from './T16.machines';
import { rulesUnit } from './T16.rules';
import { theoryUnit } from './T16.theory';

export const units: readonly DeskUnit[] = [twoUnit, threeUnit, rulesUnit, theoryUnit];
