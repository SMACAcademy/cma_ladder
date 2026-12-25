import type { DeskUnit } from '../types';
import { housesUnit } from './F04.houses';
import { workUnit } from './F04.work';

/** F04 Reserve Bank, banks, NBFCs, insurers and pension funds. */
export const units: readonly DeskUnit[] = [housesUnit, workUnit];
