/** K19 Decisions with probabilities: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { lotUnit } from './K19.lot';
import { pricesUnit } from './K19.prices';
import { spreadUnit } from './K19.spread';
import { theoryUnit } from './K19.theory';

export const units: readonly DeskUnit[] = [pricesUnit, lotUnit, spreadUnit, theoryUnit];
