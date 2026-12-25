/** T02 Demand forecasting: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T02.figures';
import { wordTemplates } from './T02.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
