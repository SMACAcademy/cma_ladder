import type { DeskUnit } from '../types';
import { admissionUnit, memorandumUnit } from './A43.admission';
import { goodwillUnit } from './A43.goodwill';
import { theoryUnit } from './A43.theory';

/** A43 Goodwill, and admission of a partner. */
export const units: readonly DeskUnit[] = [admissionUnit, goodwillUnit, memorandumUnit, theoryUnit];
