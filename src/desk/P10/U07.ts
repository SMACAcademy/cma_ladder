import type { DeskUnit } from '../types';
import { environmentUnit } from './U07.environment';
import { systemUnit, trailUnit } from './U07.theory';

/** U07 Technology in audit, and the audit trail. */
export const units: readonly DeskUnit[] = [systemUnit, trailUnit, environmentUnit];
