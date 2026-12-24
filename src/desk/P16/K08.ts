/** K08 Six Sigma: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { projectUnit } from './K08.project';
import { stepsUnit } from './K08.steps';
import { dmaicUnit } from './K08.theory';

export const units: readonly DeskUnit[] = [projectUnit, stepsUnit, dmaicUnit];
