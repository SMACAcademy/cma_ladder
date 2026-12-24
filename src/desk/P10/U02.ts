import type { DeskUnit } from '../types';
import { eventsUnit, forceUnit } from './U02.theory';

/** U02 Standards on Auditing. */
export const units: readonly DeskUnit[] = [forceUnit, eventsUnit];
