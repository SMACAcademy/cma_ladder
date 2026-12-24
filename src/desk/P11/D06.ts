import type { DeskUnit } from '../types';
import { choiceUnit } from './D06.choice';
import { crosstabUnit } from './D06.crosstab';

/** D06 Choosing and reading charts, and the tools. */
export const units: readonly DeskUnit[] = [choiceUnit, crosstabUnit];
