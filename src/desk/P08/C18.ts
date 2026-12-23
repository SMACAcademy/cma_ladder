import type { DeskUnit } from '../types';
import { batchUnit } from './C18.batch';
import { jobsAccountUnit } from './C18.jobsAccount';
import { quotationUnit } from './C18.quotation';
import { theoryUnit } from './C18.theory';

/** C18 Job and batch costing. */
export const units: readonly DeskUnit[] = [quotationUnit, batchUnit, jobsAccountUnit, theoryUnit];
