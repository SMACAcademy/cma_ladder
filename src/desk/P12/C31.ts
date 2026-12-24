import type { DeskUnit } from '../types';
import { capacityUnit, customersUnit } from './C31.customers';
import { valueUnit } from './C31.theory';

/** C31 Activity based costing in decisions. */
export const units: readonly DeskUnit[] = [customersUnit, capacityUnit, valueUnit];
