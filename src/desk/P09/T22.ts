/** Written units of T22, both theory: from inspection to total quality, and a certificate to ISO 9001. */
import type { DeskUnit } from '../types';
import { isoUnit, qualityUnit } from './T22.theory';

export const units: readonly DeskUnit[] = [qualityUnit, isoUnit];
