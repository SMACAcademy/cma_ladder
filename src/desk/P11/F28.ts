import type { DeskUnit } from '../types';
import { layersUnit } from './F28.layers';
import { termsUnit } from './F28.terms';

/** F28 Capital stack, collateral and covenants. */
export const units: readonly DeskUnit[] = [layersUnit, termsUnit];
