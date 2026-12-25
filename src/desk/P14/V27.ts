/** V27 ETFs, REITs and InvITs: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { etfUnit } from './V27.etf';
import { theoryUnit } from './V27.theory';
import { trustUnit } from './V27.trust';

export const units: readonly DeskUnit[] = [etfUnit, trustUnit, theoryUnit];
