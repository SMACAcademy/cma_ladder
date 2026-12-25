/** F28 Capital stack, collateral and covenants: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F28.figures';
import { wordTemplates } from './F28.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
