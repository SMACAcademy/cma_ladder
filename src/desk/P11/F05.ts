import type { DeskUnit } from '../types';
import { fundsUnit } from './F05.funds';
import { sebiUnit } from './F05.sebi';

/** F05 Alternative investment funds, and the rules of SEBI. */
export const units: readonly DeskUnit[] = [fundsUnit, sebiUnit];
