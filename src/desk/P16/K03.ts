/** K03 Value chain analysis and value engineering: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { functionsUnit } from './K03.functions';
import { studyUnit } from './K03.theory';
import { tradeUnit } from './K03.trade';

export const units: readonly DeskUnit[] = [wholeQuestion(functionsUnit), tradeUnit, studyUnit];
