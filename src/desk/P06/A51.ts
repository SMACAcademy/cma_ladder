import type { DeskUnit } from '../types';
import { leasebackUnit, officeUnit } from './A51.change';
import { lesseeUnit, lessorUnit } from './A51.finance';

/** A51 Lease accounting under AS 19, compared with Ind AS 116. */
export const units: readonly DeskUnit[] = [lesseeUnit, lessorUnit, leasebackUnit, officeUnit];
