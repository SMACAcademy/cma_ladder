import type { DeskUnit } from '../types';
import { cycles } from './F22.cycle';
import { finance, levels } from './F22.policies';

/** F22 Working capital: policy, operating cycle and cash cycle. */
export const units: readonly DeskUnit[] = [cycles, levels, finance];
