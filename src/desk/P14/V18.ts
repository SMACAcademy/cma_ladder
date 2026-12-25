/** V18 Technical analysis: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { daysUnit } from './V18.days';
import { peaksUnit } from './V18.peaks';
import { remarksUnit } from './V18.remarks';
import { ruleUnit } from './V18.rule';

export const units: readonly DeskUnit[] = [daysUnit, ruleUnit, peaksUnit, remarksUnit];
