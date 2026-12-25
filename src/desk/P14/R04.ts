/** R04 Options: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { boardUnit } from './R04.board';
import { theoryUnit } from './R04.theory';
import { waysUnit } from './R04.ways';
import { wholeUnit } from './R04.whole';

export const units: readonly DeskUnit[] = [boardUnit, waysUnit, wholeUnit, theoryUnit];
