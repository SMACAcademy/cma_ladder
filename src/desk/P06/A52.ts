import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { debtorsUnit } from './A52.debtors';
import { finalUnit, wholesaleUnit } from './A52.final';
import { countUnit, lossesUnit } from './A52.system';

/** A52 Dependent branches: debtors, stock and debtors, and final accounts systems. */
export const units: readonly DeskUnit[] = [wholeQuestion(debtorsUnit), wholeQuestion(lossesUnit), countUnit, finalUnit, wholesaleUnit];
