/** R17 Currency futures, options and swaps: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { marginUnit } from './R17.margin';
import { swapUnit } from './R17.swap';
import { theoryUnit } from './R17.theory';
import { waysUnit } from './R17.ways';

export const units: readonly DeskUnit[] = [waysUnit, marginUnit, swapUnit, theoryUnit];
