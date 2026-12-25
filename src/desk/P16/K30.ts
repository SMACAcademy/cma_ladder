/** K30 Sales and profit variances in marginal and absorption costing: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { bonusUnit } from './K30.bonus';
import { marketUnit } from './K30.market';
import { monthUnit } from './K30.month';
import { offersUnit } from './K30.offers';

export const units: readonly DeskUnit[] = [wholeQuestion(monthUnit), marketUnit, offersUnit, bonusUnit];
