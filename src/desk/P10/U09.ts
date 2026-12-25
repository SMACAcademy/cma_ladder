import type { DeskUnit } from '../types';
import { officeUnit } from './U09.cases';
import { removalUnit, rotationUnit } from './U09.dates';

/** U09 Appointing, rotating, paying and removing the auditor. */
export const units: readonly DeskUnit[] = [officeUnit, removalUnit, rotationUnit];
