import type { DeskUnit } from '../types';
import { centreUnit } from './T04.centre';
import { exchangeUnit } from './T04.exchange';
import { layoutUnit } from './T04.layout';
import { ratingUnit } from './T04.rating';
import { theoryUnit } from './T04.theory';
import { volumeUnit } from './T04.volume';

/** T04 Facility location and layout. */
export const units: readonly DeskUnit[] = [ratingUnit, centreUnit, volumeUnit, layoutUnit, theoryUnit, exchangeUnit];
