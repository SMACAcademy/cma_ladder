import type { DeskUnit } from '../types';
import { bigUnit, priceUnit } from './C34.orders';
import { quotesUnit } from './C34.quotes';

/** C34 Pricing decisions and special orders. */
export const units: readonly DeskUnit[] = [priceUnit, bigUnit, quotesUnit];
