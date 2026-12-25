/** V07 Certainty equivalents and risk-adjusted rates: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { choiceUnit } from './V07.choice';
import { groupUnit } from './V07.group';
import { linkUnit } from './V07.link';
import { theoryUnit } from './V07.theory';

export const units: readonly DeskUnit[] = [choiceUnit, groupUnit, linkUnit, theoryUnit];
