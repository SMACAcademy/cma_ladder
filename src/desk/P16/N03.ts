/** Written units of N03: a whole question on one last table, a contract as an equation, a cheapest mix through its dual, and three proposals tested by ranges. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { claimsUnit } from './N03.claims';
import { contractUnit } from './N03.contract';
import { offerUnit } from './N03.offer';
import { throughUnit } from './N03.through';

export const units: readonly DeskUnit[] = [wholeQuestion(offerUnit), contractUnit, throughUnit, claimsUnit];
