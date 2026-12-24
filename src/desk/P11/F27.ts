import type { DeskUnit } from '../types';
import { small, three } from './F27.bank';
import { order, paper } from './F27.market';

/** F27 Financing working capital: bank limits, commercial paper and exports. */
export const units: readonly DeskUnit[] = [three, small, paper, order];
