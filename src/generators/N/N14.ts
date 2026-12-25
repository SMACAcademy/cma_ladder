/** N14 Maxima and minima for a firm: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N14.figures';
import { wordTemplates } from './N14.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
