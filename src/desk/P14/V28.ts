/** V28 Return and risk of a portfolio: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { claimsUnit } from './V28.claims';
import { plansUnit } from './V28.plans';
import { trioUnit } from './V28.trio';
import { yearsUnit } from './V28.years';

export const units: readonly DeskUnit[] = [trioUnit, yearsUnit, plansUnit, claimsUnit];
