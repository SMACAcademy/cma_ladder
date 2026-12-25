/** R11 International financial institutions and markets: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { bondsUnit } from './R11.bonds';
import { housesUnit } from './R11.houses';
import { paymentsUnit } from './R11.payments';

export const units: readonly DeskUnit[] = [paymentsUnit, housesUnit, bondsUnit];
