import type { DeskUnit } from '../types';
import { officeUnit } from './U10.cases';
import { fraudUnit } from './U10.fraud';

/** U10 Rights, duties and liabilities of the auditor. */
export const units: readonly DeskUnit[] = [officeUnit, fraudUnit];
