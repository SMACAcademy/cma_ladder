/** R05 Option strategies: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { calmUnit } from './R05.calm';
import { riseUnit } from './R05.rise';
import { theoryUnit } from './R05.theory';
import { wholeUnit } from './R05.whole';

export const units: readonly DeskUnit[] = [wholeUnit, riseUnit, calmUnit, theoryUnit];
