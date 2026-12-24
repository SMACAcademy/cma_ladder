import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { companyUnit } from './A49.company';
import { keepUnit, saleUnit } from './A49.sale';
import { theoryUnit } from './A49.theory';

/** A49 Conversion or sale of a firm to a company. */
export const units: readonly DeskUnit[] = [wholeQuestion(saleUnit), wholeQuestion(companyUnit), wholeQuestion(keepUnit), theoryUnit];
