/** K16 Target costing: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { launchUnit } from './K16.launch';
import { machineUnit } from './K16.machine';
import { redesignUnit } from './K16.redesign';
import { theoryUnit } from './K16.theory';

export const units: readonly DeskUnit[] = [launchUnit, redesignUnit, machineUnit, theoryUnit];
