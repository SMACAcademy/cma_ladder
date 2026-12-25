import type { DeskUnit } from '../types';
import { firmUnit } from './A72.firm';
import { jointUnit } from './A72.joint';
import { partUnit } from './A72.part';
import { theoryUnit } from './A72.theory';

/** A72 Underwriting of shares and debentures. */
export const units: readonly DeskUnit[] = [jointUnit, firmUnit, partUnit, theoryUnit];
