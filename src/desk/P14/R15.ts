/** R15 Forward rates and covered interest arbitrage: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { boardUnit } from './R15.board';
import { boxUnit } from './R15.box';
import { surplusUnit } from './R15.surplus';
import { theoryUnit } from './R15.theory';

export const units: readonly DeskUnit[] = [boxUnit, boardUnit, surplusUnit, theoryUnit];
