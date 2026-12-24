import type { DeskUnit } from '../types';
import { bulk, classes, jit } from './F25.stock';

/** F25 Managing inventory. */
export const units: readonly DeskUnit[] = [bulk, classes, jit];
