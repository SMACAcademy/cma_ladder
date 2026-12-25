/** V32 Capital asset pricing model in depth: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { fundUnit } from './V32.fund';
import { lowerUnit } from './V32.lower';
import { theoryUnit } from './V32.theory';
import { wholeUnit } from './V32.whole';

export const units: readonly DeskUnit[] = [wholeUnit, fundUnit, lowerUnit, theoryUnit];
