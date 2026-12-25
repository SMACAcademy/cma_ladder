/** R14 Cross rates and arbitrage in the spot market: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { importerUnit } from './R14.importer';
import { placesUnit } from './R14.places';
import { roundUnit } from './R14.round';
import { theoryUnit } from './R14.theory';

export const units: readonly DeskUnit[] = [roundUnit, importerUnit, placesUnit, theoryUnit];
