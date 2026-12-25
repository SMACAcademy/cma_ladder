/** V10 Real options: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { licenceUnit } from './V10.licence';
import { rightsUnit } from './V10.rights';
import { stageUnit } from './V10.stage';
import { theoryUnit } from './V10.theory';

export const units: readonly DeskUnit[] = [rightsUnit, licenceUnit, stageUnit, theoryUnit];
