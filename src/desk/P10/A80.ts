import type { DeskUnit } from '../types';
import { contributionsUnit } from './A80.contributions';
import { depositsUnit } from './A80.deposits';
import { sheetUnit } from './A80.sheet';
import { tariffUnit } from './A80.tariff';
import { theoryUnit } from './A80.theory';

/** A80 Accounts of an electricity company. */
export const units: readonly DeskUnit[] = [depositsUnit, contributionsUnit, tariffUnit, sheetUnit, theoryUnit];
