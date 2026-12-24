import type { DeskUnit } from '../types';
import { claimsUnit } from './F15.claims';
import { startupUnit } from './F15.startup';

/** F15 Sources of finance, and money for a start-up. */
export const units: readonly DeskUnit[] = [startupUnit, claimsUnit];
