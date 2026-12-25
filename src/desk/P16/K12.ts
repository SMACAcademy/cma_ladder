import type { DeskUnit } from '../types';
import { bidUnit } from './K12.bid';
import { capitalUnit } from './K12.capital';
import { lineUnit } from './K12.line';
import { proposalsUnit } from './K12.proposals';
import { theoryUnit } from './K12.theory';

/** K12 Pricing decisions. */
export const units: readonly DeskUnit[] = [lineUnit, proposalsUnit, capitalUnit, bidUnit, theoryUnit];
