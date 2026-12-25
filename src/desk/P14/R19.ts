/** R19 Forward contracts, early delivery, cancellation and extension: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { drawerUnit } from './R19.drawer';
import { shipUnit } from './R19.ship';
import { theoryUnit } from './R19.theory';
import { wholeUnit } from './R19.whole';

export const units: readonly DeskUnit[] = [wholeUnit, shipUnit, drawerUnit, theoryUnit];
