/** V08 Expected NPV and its standard deviation: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { mixedUnit } from './V08.mixed';
import { openUnit } from './V08.open';
import { pathsUnit } from './V08.paths';
import { rivalsUnit } from './V08.rivals';

export const units: readonly DeskUnit[] = [pathsUnit, openUnit, rivalsUnit, mixedUnit];
