import type { DeskUnit } from '../types';
import { nextUnit, tenderUnit } from './C06.estimates';
import { fireUnit, sheetUnit } from './C06.sheet';

/** C06 Cost terms, classification and the full cost sheet. */
export const units: readonly DeskUnit[] = [sheetUnit, tenderUnit, nextUnit, fireUnit];
