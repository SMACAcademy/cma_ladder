/** V02 NPV against IRR: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { legacyUnit } from './V02.legacy';
import { quarryUnit } from './V02.quarry';
import { remarksUnit } from './V02.remarks';
import { rivalsUnit } from './V02.rivals';

export const units: readonly DeskUnit[] = [rivalsUnit, quarryUnit, legacyUnit, remarksUnit];
