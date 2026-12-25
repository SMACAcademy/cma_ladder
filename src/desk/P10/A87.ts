import type { DeskUnit } from '../types';
import { bonusUnit } from './A87.bonus';
import { dilutedUnit } from './A87.diluted';
import { rightsUnit } from './A87.rights';
import { theoryUnit } from './A87.theory';

/** A87 Earnings per share: Ind AS 33 and AS 20. */
export const units: readonly DeskUnit[] = [bonusUnit, rightsUnit, dilutedUnit, theoryUnit];
