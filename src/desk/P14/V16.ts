/** V16 Securitisation: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { stripsUnit } from './V16.strips';
import { theoryUnit } from './V16.theory';
import { wholeUnit } from './V16.whole';

export const units: readonly DeskUnit[] = [wholeUnit, stripsUnit, theoryUnit];
