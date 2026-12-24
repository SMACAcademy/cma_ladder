/** V04 Inflation in capital budgeting: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { contractUnit } from './V04.contract';
import { routesUnit } from './V04.routes';
import { theoryUnit } from './V04.theory';
import { wholeUnit } from './V04.whole';

export const units: readonly DeskUnit[] = [wholeUnit, routesUnit, contractUnit, theoryUnit];
