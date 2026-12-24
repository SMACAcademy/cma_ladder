import type { DeskUnit } from '../types';
import { boardUnit } from './D05.board';
import { architectureUnit } from './D05.theory';

/** D05 Presenting data: purpose, architecture and dashboards. */
export const units: readonly DeskUnit[] = [architectureUnit, boardUnit];
