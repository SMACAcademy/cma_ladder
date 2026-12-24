import type { DeskUnit } from '../types';
import { profitUnit } from './A78.profit';
import { rebateUnit } from './A78.rebate';
import { sheetUnit } from './A78.sheet';
import { theoryUnit } from './A78.theory';

/** A78 Final accounts of a banking company. */
export const units: readonly DeskUnit[] = [rebateUnit, profitUnit, sheetUnit, theoryUnit];
