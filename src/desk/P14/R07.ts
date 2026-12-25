/** R07 Black-Scholes model and the Greeks: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { coverUnit } from './R07.cover';
import { payoutUnit } from './R07.payout';
import { theoryUnit } from './R07.theory';
import { wholeUnit } from './R07.whole';

export const units: readonly DeskUnit[] = [wholeUnit, payoutUnit, coverUnit, theoryUnit];
