import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { partnersUnit } from './A50.partners';
import { statementsUnit } from './A50.statements';
import { theoryUnit } from './A50.theory';

/** A50 Accounts of a limited liability partnership. */
export const units: readonly DeskUnit[] = [wholeQuestion(statementsUnit), wholeQuestion(partnersUnit), theoryUnit];
