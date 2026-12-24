/** V09 Decision trees for projects: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { rentUnit } from './V09.rent';
import { sitesUnit } from './V09.sites';
import { stagesUnit } from './V09.stages';
import { theoryUnit } from './V09.theory';

export const units: readonly DeskUnit[] = [sitesUnit, stagesUnit, rentUnit, theoryUnit];
