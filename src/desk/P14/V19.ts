/** V19 Valuing shares by dividends: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { pauseUnit } from './V19.pause';
import { plansUnit } from './V19.plans';
import { remarksUnit } from './V19.remarks';
import { stagesUnit } from './V19.stages';

export const units: readonly DeskUnit[] = [stagesUnit, plansUnit, pauseUnit, remarksUnit];
