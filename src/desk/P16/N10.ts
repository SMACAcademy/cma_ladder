/** Written units of N10: a whole question from conditions in words to two offers, a project at a review, one machine for three activities, and people moved within the float. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { craneUnit } from './N10.crane';
import { offersUnit } from './N10.offers';
import { peopleUnit } from './N10.people';
import { reviewUnit } from './N10.review';

export const units: readonly DeskUnit[] = [wholeQuestion(offersUnit), reviewUnit, craneUnit, peopleUnit];
