/** Written questions of A62: two methods, a refund, and several grants in one year. */
import type { DeskUnit } from '../types';
import { methodsUnit } from './A62.methods';
import { refundUnit } from './A62.refund';
import { severalUnit } from './A62.several';

export const units: readonly DeskUnit[] = [methodsUnit, refundUnit, severalUnit];
