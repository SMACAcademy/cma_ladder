import type { DeskUnit } from '../types';
import { dealsUnit } from './F10.deals';
import { firmUnit } from './F10.firm';
import { lenderUnit } from './F10.lender';

/** F10 Ratios: meaning, working and reading. */
export const units: readonly DeskUnit[] = [firmUnit, dealsUnit, lenderUnit];
