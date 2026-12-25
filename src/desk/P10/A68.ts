import type { DeskUnit } from '../types';
import { freshUnit, limitsUnit } from './A68.limits';
import { sheetUnit } from './A68.sheet';
import { theoryUnit } from './A68.theory';

/** A68 Buy-back of shares. */
export const units: readonly DeskUnit[] = [limitsUnit, sheetUnit, freshUnit, theoryUnit];
