import type { DeskUnit } from '../types';
import { fullUnit, partialUnit } from './A58.default';
import { instalmentUnit } from './A58.instalment';
import { debtorsUnit, finalUnit, systemUnit } from './A58.trading';

/** A58 Repossession, hire purchase trading, and instalment sales. */
export const units: readonly DeskUnit[] = [fullUnit, partialUnit, debtorsUnit, systemUnit, instalmentUnit, finalUnit];
