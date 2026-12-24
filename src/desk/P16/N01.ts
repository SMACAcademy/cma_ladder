/** Written units of N01: a whole blend with a stricter buyer, six roads with two unknowns, cash over two quarters, several best plans, and theory. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { blendUnit } from './N01.blend';
import { cashUnit } from './N01.cash';
import { freightUnit } from './N01.freight';
import { theoryUnit } from './N01.theory';
import { tiesUnit } from './N01.ties';

export const units: readonly DeskUnit[] = [wholeQuestion(blendUnit), freightUnit, cashUnit, tiesUnit, theoryUnit];
