import type { DeskUnit } from '../types';
import { techniquesUnit } from './U06.techniques';
import { analysisUnit, samplingUnit } from './U06.theory';

/** U06 Sampling, techniques and analytical procedures. */
export const units: readonly DeskUnit[] = [samplingUnit, analysisUnit, techniquesUnit];
