import type { DeskUnit } from '../types';
import { pastUnit } from './A42.past';
import { theoryUnit } from './A42.theory';
import { guaranteeUnit, yearUnit } from './A42.year';

/** A42 Partnership: appropriation, capitals, guarantee and past adjustments. */
export const units: readonly DeskUnit[] = [yearUnit, guaranteeUnit, pastUnit, theoryUnit];
