/** V03 Unequal lives, replacement and abandonment: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { casesUnit } from './V03.cases';
import { exitUnit } from './V03.exit';
import { fleetUnit } from './V03.fleet';
import { pumpsUnit } from './V03.pumps';

export const units: readonly DeskUnit[] = [fleetUnit, pumpsUnit, exitUnit, casesUnit];
