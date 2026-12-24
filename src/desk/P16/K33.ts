/** K33 Uniform costing and inter-firm comparison: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { firmsUnit } from './K33.firms';
import { priceUnit } from './K33.price';
import { theoryUnit } from './K33.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(firmsUnit), priceUnit, theoryUnit];
