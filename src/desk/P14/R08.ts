/** R08 Interest rate and credit default swaps: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { leaveUnit } from './R08.leave';
import { protectUnit } from './R08.protect';
import { theoryUnit } from './R08.theory';
import { wholeUnit } from './R08.whole';

export const units: readonly DeskUnit[] = [wholeUnit, leaveUnit, protectUnit, theoryUnit];
