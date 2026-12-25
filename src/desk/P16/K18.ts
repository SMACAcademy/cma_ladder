/** K18 Asset life cycle costing: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { makesUnit } from './K18.makes';
import { powerUnit } from './K18.power';
import { surveyUnit } from './K18.survey';
import { theoryUnit } from './K18.theory';

export const units: readonly DeskUnit[] = [makesUnit, surveyUnit, powerUnit, theoryUnit];
