/** V05 Capital rationing and integer programming: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { pricesUnit } from './V05.prices';
import { theoryUnit } from './V05.theory';
import { waitUnit } from './V05.wait';
import { wholeUnit } from './V05.whole';

export const units: readonly DeskUnit[] = [wholeUnit, waitUnit, pricesUnit, theoryUnit];
