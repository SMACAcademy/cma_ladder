import type { DeskUnit } from '../types';
import { riskAuditUnit } from './U05.risk';
import { companiesUnit, controlsUnit } from './U05.theory';

/** U05 Internal audit, and internal financial controls. */
export const units: readonly DeskUnit[] = [companiesUnit, controlsUnit, riskAuditUnit];
