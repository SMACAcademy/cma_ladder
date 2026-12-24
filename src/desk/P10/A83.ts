import type { DeskUnit } from '../types';
import { capitalUnit } from './A83.capital';
import { sheetUnit } from './A83.sheet';
import { theoryUnit } from './A83.theory';

/** A83 Conceptual framework, and presentation under Ind AS 1. */
export const units: readonly DeskUnit[] = [capitalUnit, sheetUnit, theoryUnit];
