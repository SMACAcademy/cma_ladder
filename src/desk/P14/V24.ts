/** V24 Rules for mutual funds: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { costsUnit } from './V24.costs';
import { runUnit } from './V24.run';
import { theoryUnit } from './V24.theory';

export const units: readonly DeskUnit[] = [costsUnit, runUnit, theoryUnit];
