/** V22 Duration, convexity and convertible bonds: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { convertUnit } from './V22.convert';
import { matchUnit } from './V22.match';
import { theoryUnit } from './V22.theory';
import { wholeUnit } from './V22.whole';

export const units: readonly DeskUnit[] = [wholeUnit, matchUnit, convertUnit, theoryUnit];
