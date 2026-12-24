import type { DeskUnit } from '../types';
import { polishUnit, suppliersUnit } from './C35.supply';
import { workshopUnit } from './C35.workshop';

/** C35 Make or buy, and subcontracting. */
export const units: readonly DeskUnit[] = [polishUnit, suppliersUnit, workshopUnit];
