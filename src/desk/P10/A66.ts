import type { DeskUnit } from '../types';
import { bonusUnit, bothUnit } from './A66.bonus';
import { rightsUnit } from './A66.rights';
import { sweatUnit } from './A66.sweat';
import { theoryUnit } from './A66.theory';

/** A66 Rights issue, bonus issue and sweat equity. */
export const units: readonly DeskUnit[] = [bonusUnit, rightsUnit, sweatUnit, bothUnit, theoryUnit];
