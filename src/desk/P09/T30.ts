import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { pricesUnit } from './T30.prices';
import { seasonUnit } from './T30.season';
import { systemsUnit } from './T30.systems';
import { theoryUnit } from './T30.theory';

/** T30 Stock when demand varies. */
export const units: readonly DeskUnit[] = [wholeQuestion(systemsUnit), pricesUnit, wholeQuestion(seasonUnit), theoryUnit];
