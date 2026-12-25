/** K04 Re-engineering and supply chain management: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { processUnit } from './K04.process';
import { shelfUnit } from './K04.shelf';
import { chainUnit } from './K04.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(processUnit), shelfUnit, chainUnit];
