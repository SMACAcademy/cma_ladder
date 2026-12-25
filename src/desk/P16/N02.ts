/** Written units of N02: a whole question on a buyer's wish, a table with gaps, a cheapest batch, two best plans, and a contract that cannot be kept. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { batchUnit } from './N02.batch';
import { choiceUnit } from './N02.choice';
import { gapsUnit } from './N02.gaps';
import { promiseUnit } from './N02.promise';
import { shortUnit } from './N02.short';

export const units: readonly DeskUnit[] = [wholeQuestion(promiseUnit), gapsUnit, batchUnit, choiceUnit, shortUnit];
