import type { DeskUnit } from '../types';
import { authorityUnit, gapsUnit, opinionsUnit } from './U19.theory';

/** U19 Reporting on internal financial controls, and the NFRA. */
export const units: readonly DeskUnit[] = [opinionsUnit, gapsUnit, authorityUnit];
