import type { DeskUnit } from '../types';
import { contractAccountUnit, plantAtCostUnit } from './C19.account';
import { escalationUnit } from './C19.escalation';
import { nearEndUnit } from './C19.nearEnd';
import { secondYearUnit } from './C19.secondYear';
import { theoryUnit } from './C19.theory';

/** C19 Contract costing. */
export const units: readonly DeskUnit[] = [contractAccountUnit, plantAtCostUnit, nearEndUnit, escalationUnit, theoryUnit, secondYearUnit];
