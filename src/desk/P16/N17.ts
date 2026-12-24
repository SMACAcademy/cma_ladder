/** Written units of N17: a whole question on two causes and a price, two smoothing constants, a third cause, an input–output model, and theory. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { chainUnit } from './N17.chain';
import { fitUnit } from './N17.fit';
import { priceUnit } from './N17.price';
import { shelfUnit } from './N17.shelf';
import { theoryUnit } from './N17.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(priceUnit), shelfUnit, fitUnit, chainUnit, theoryUnit];
