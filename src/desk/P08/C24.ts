import type { DeskUnit } from '../types';
import { makeUnit, mixUnit } from './C24.mix';
import { closeUnit, orderUnit } from './C24.orders';

/** C24 Marginal costing in decisions. */
export const units: readonly DeskUnit[] = [mixUnit, makeUnit, orderUnit, closeUnit];
