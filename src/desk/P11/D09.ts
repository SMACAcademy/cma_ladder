import type { DeskUnit } from '../types';
import { robotUnit } from './D09.robot';
import { technologyUnit } from './D09.theory';

/** D09 XBRL, cloud, business intelligence, AI and automation. */
export const units: readonly DeskUnit[] = [robotUnit, technologyUnit];
