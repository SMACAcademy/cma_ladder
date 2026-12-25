/** V34 Levered and unlevered beta: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { buyBackUnit } from './V34.buyback';
import { groupUnit } from './V34.group';
import { peersUnit } from './V34.peers';
import { theoryUnit } from './V34.theory';

export const units: readonly DeskUnit[] = [peersUnit, buyBackUnit, groupUnit, theoryUnit];
