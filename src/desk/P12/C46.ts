/** Written units of C46: DuPont analysis of two companies, a project under ROI and residual income, missing figures of divisions, and theory. */
import type { DeskUnit } from '../types';
import { missingUnit, projectUnit, twoFirmsUnit } from './C46.returns';
import { theoryUnit } from './C46.theory';

export const units: readonly DeskUnit[] = [twoFirmsUnit, projectUnit, missingUnit, theoryUnit];
