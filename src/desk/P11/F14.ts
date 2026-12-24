import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { directUnit } from './F14.direct';
import { indirectUnit } from './F14.indirect';
import { readingUnit } from './F14.reading';
import { theoryUnit } from './F14.theory';

/** F14 Cash flow statement and its analysis. The first unit is a whole exam question of 14 marks. */
export const units: readonly DeskUnit[] = [wholeQuestion(indirectUnit), directUnit, readingUnit, theoryUnit];
