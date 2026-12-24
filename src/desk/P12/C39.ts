import type { DeskUnit } from '../types';
import { abroadUnit } from './C39.abroad';
import { hoursUnit } from './C39.hours';
import { rangeUnit } from './C39.range';
import { theoryUnit } from './C39.theory';

/** C39 Setting a transfer price, at home and abroad. */
export const units: readonly DeskUnit[] = [rangeUnit, hoursUnit, abroadUnit, theoryUnit];
