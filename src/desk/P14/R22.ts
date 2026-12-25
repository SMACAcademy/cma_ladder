/** R22 Digital assets, regulation and governance: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { ideasUnit } from './R22.ideas';
import { lawUnit } from './R22.law';
import { taxUnit } from './R22.tax';

export const units: readonly DeskUnit[] = [taxUnit, lawUnit, ideasUnit];
