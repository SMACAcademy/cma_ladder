import type { DeskUnit } from '../types';
import { gradesUnit } from './F07.grades';
import { guardsUnit } from './F07.guards';

/** F07 Trading, depositories, insider trading and credit rating. */
export const units: readonly DeskUnit[] = [guardsUnit, gradesUnit];
