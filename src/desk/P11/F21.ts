import type { DeskUnit } from '../types';
import { budgetUnit } from './F21.budget';
import { groupUnit } from './F21.group';
import { livesUnit } from './F21.lives';
import { rivalsUnit } from './F21.rivals';

/** F21 Choosing projects: conflicts, rationing, lives and hurdle rates. */
export const units: readonly DeskUnit[] = [rivalsUnit, budgetUnit, livesUnit, groupUnit];
