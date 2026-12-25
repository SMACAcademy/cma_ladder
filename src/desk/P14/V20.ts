/** V20 Valuing shares by free cash flow and multiples: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { cashUnit } from './V20.cash';
import { methodsUnit } from './V20.methods';
import { peersUnit } from './V20.peers';
import { rightsUnit } from './V20.rights';
import { settlementUnit } from './V20.settlement';

export const units: readonly DeskUnit[] = [cashUnit, peersUnit, rightsUnit, methodsUnit, settlementUnit];
