/** V33 Single index, multifactor and arbitrage pricing models: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { bestUnit } from './V33.best';
import { modelsUnit } from './V33.models';
import { riskUnit } from './V33.risk';
import { theoryUnit } from './V33.theory';
import { tradeUnit } from './V33.trade';

export const units: readonly DeskUnit[] = [bestUnit, riskUnit, tradeUnit, theoryUnit, modelsUnit];
