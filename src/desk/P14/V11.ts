/** V11 Sensitivity and scenario analysis: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { rankingUnit } from './V11.ranking';
import { storiesUnit } from './V11.stories';
import { taxUnit } from './V11.tax';
import { theoryUnit } from './V11.theory';

export const units: readonly DeskUnit[] = [rankingUnit, taxUnit, storiesUnit, theoryUnit];
