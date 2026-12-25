/** Written questions of A76: one cash book under two standards, foreign currency, extraordinary items, and theory. */
import type { DeskUnit } from '../types';
import { bookUnit } from './A76.book';
import { dollarsUnit } from './A76.dollars';
import { floodUnit } from './A76.flood';
import { theoryUnit } from './A76.theory';

export const units: readonly DeskUnit[] = [bookUnit, dollarsUnit, floodUnit, theoryUnit];
