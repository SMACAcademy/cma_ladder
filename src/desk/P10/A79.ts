import type { DeskUnit } from '../types';
import { capitalUnit } from './A79.capital';
import { interestUnit } from './A79.interest';
import { provisionsUnit } from './A79.provisions';
import { theoryUnit } from './A79.theory';

/** A79 Bank assets: income recognition, provisions and capital. */
export const units: readonly DeskUnit[] = [provisionsUnit, interestUnit, capitalUnit, theoryUnit];
