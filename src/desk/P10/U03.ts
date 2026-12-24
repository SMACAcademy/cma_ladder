import type { DeskUnit } from '../types';
import { waysUnit } from './U03.evidence';
import { claimsUnit, papersUnit } from './U03.theory';

/** U03 Engagement, audit programme, documents and evidence. */
export const units: readonly DeskUnit[] = [papersUnit, claimsUnit, waysUnit];
