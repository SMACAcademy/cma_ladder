import type { DeskUnit } from '../types';
import { compareUnit, runsUnit } from './C30.compare';
import { servicesUnit, wordsUnit } from './C30.services';

/** C30 Activity based costing: pools, drivers and product cost. */
export const units: readonly DeskUnit[] = [compareUnit, runsUnit, servicesUnit, wordsUnit];
