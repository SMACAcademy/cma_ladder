/** R21 Digital finance, digital money and payments: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { cashUnit } from './R21.cash';
import { lenderUnit } from './R21.lender';
import { moneyUnit } from './R21.money';

export const units: readonly DeskUnit[] = [cashUnit, lenderUnit, moneyUnit];
