import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { gapUnit } from './T14.gap';
import { profitUnit } from './T14.profit';
import { thinUnit } from './T14.thin';
import { vogelUnit } from './T14.vogel';

/** T14 The transportation problem. */
export const units: readonly DeskUnit[] = [vogelUnit, gapUnit, wholeQuestion(profitUnit), thinUnit];
