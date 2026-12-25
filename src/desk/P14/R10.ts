/** R10 Caps, floors and collars: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { floorUnit } from './R10.floor';
import { periodsUnit } from './R10.periods';
import { theoryUnit } from './R10.theory';
import { wholeUnit } from './R10.whole';

export const units: readonly DeskUnit[] = [wholeUnit, periodsUnit, floorUnit, theoryUnit];
