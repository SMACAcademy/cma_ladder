/** K07 Lean accounting: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { boxUnit } from './K07.box';
import { stockUnit } from './K07.stock';
import { streamsUnit } from './K07.streams';
import { reportsUnit } from './K07.theory';

export const units: readonly DeskUnit[] = [streamsUnit, boxUnit, stockUnit, reportsUnit];
