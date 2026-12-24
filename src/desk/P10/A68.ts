import type { DeskUnit } from '../types';
import { freshUnit, limitsUnit } from './A68.limits';
import { sheetUnit } from './A68.sheet';

/** A68 Buy-back of shares. */
export const units: readonly DeskUnit[] = [limitsUnit, sheetUnit, freshUnit];
