import type { DeskUnit } from '../types';
import { groupsUnit, interestUnit } from './A65.allotment';
import { notesUnit } from './A65.notes';
import { reissueUnit } from './A65.reissue';
import { theoryUnit } from './A65.theory';

/** A65 Issue of shares: applications, calls, forfeiture and reissue. */
export const units: readonly DeskUnit[] = [groupsUnit, reissueUnit, notesUnit, interestUnit, theoryUnit];
