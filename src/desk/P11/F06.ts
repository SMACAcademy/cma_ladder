import type { DeskUnit } from '../types';
import { bookUnit } from './F06.book';
import { issuesUnit } from './F06.issues';

/** F06 Capital market: instruments and ways to issue them. */
export const units: readonly DeskUnit[] = [issuesUnit, bookUnit];
