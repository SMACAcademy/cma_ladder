import type { DeskUnit } from '../types';
import { lotsUnit, spreadUnit } from './A67.cost';
import { lifeUnit } from './A67.life';
import { exerciseUnit, purchaseUnit } from './A67.shares';
import { theoryUnit } from './A67.theory';

/** A67 Employee stock options and stock purchase schemes. */
export const units: readonly DeskUnit[] = [spreadUnit, exerciseUnit, lotsUnit, purchaseUnit, lifeUnit, theoryUnit];
