/** Written units of N07: one table from two sides, a campaign against a rival, dominance, a wage table read the wrong way, and theory. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { campaignUnit } from './N07.campaign';
import { dominanceUnit, pairUnit } from './N07.rivals';
import { theoryUnit } from './N07.theory';
import { wagesUnit } from './N07.wages';

export const units: readonly DeskUnit[] = [pairUnit, wholeQuestion(campaignUnit), dominanceUnit, wagesUnit, theoryUnit];
