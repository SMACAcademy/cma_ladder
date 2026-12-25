import type { DeskUnit } from '../types';
import { policies } from './F24.policies';
import { factoring, suppliers } from './F24.sources';

/** F24 Managing receivables and payables. */
export const units: readonly DeskUnit[] = [policies, factoring, suppliers];
