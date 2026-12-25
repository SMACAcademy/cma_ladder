/** V21 Bond prices and yields: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { saverUnit } from './V21.saver';
import { spotUnit } from './V21.spot';
import { theoryUnit } from './V21.theory';
import { wholeUnit } from './V21.whole';

export const units: readonly DeskUnit[] = [wholeUnit, spotUnit, saverUnit, theoryUnit];
