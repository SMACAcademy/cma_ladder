/** V25 Net asset value, loads and returns: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { aloneUnit } from './V25.alone';
import { navUnit } from './V25.nav';
import { wholeUnit } from './V25.whole';

export const units: readonly DeskUnit[] = [wholeUnit, navUnit, aloneUnit];
