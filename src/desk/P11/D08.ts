import type { DeskUnit } from '../types';
import { forecastUnit } from './D08.forecast';
import { kindsUnit } from './D08.theory';

/** D08 Analytics and model building. */
export const units: readonly DeskUnit[] = [forecastUnit, kindsUnit];
