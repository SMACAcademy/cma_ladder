import type { DeskUnit } from '../types';
import { expansionUnit } from './T03.expansion';
import { lineUnit } from './T03.line';
import { machinesUnit } from './T03.machines';
import { theoryUnit } from './T03.theory';

/** T03 Capacity planning. */
export const units: readonly DeskUnit[] = [lineUnit, machinesUnit, expansionUnit, theoryUnit];
