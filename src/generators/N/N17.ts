/** N17 Regression and other forecasting models: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N17.figures';
import { wordTemplates } from './N17.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
