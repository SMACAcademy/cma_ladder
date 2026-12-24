/** Written questions of A60: cost and parts of a machine, revaluation, and a duty to dismantle. */
import type { DeskUnit } from '../types';
import { dismantlingUnit } from './A60.dismantling';
import { machineUnit } from './A60.machine';
import { revaluationUnit } from './A60.revaluation';

export const units: readonly DeskUnit[] = [machineUnit, revaluationUnit, dismantlingUnit];
