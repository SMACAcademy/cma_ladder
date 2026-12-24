import type { DeskUnit } from '../types';
import { lotsUnit, spreadUnit } from './A67.cost';
import { exerciseUnit, purchaseUnit } from './A67.shares';

/** A67 Employee stock options and stock purchase schemes. */
export const units: readonly DeskUnit[] = [spreadUnit, exerciseUnit, lotsUnit, purchaseUnit];
