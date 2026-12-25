import type { DeskUnit } from '../types';
import { bonusUnit } from './F31.bonus';
import { irrelevanceUnit } from './F31.irrelevance';
import { modelsUnit } from './F31.models';

/** F31 Dividend decisions and theories. */
export const units: readonly DeskUnit[] = [modelsUnit, irrelevanceUnit, bonusUnit];
