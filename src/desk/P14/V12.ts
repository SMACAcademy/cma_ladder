/** V12 Monte Carlo simulation of a project: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { linkedUnit } from './V12.linked';
import { machinesUnit } from './V12.machines';
import { runsUnit } from './V12.runs';
import { theoryUnit } from './V12.theory';

export const units: readonly DeskUnit[] = [runsUnit, linkedUnit, machinesUnit, theoryUnit];
