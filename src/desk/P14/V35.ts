/** V35 Measures of portfolio performance: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { flowsUnit } from './V35.flows';
import { mandateUnit } from './V35.mandate';
import { theoryUnit } from './V35.theory';
import { wholeUnit } from './V35.whole';

export const units: readonly DeskUnit[] = [wholeUnit, mandateUnit, flowsUnit, theoryUnit];
