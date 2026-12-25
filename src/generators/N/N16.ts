/** N16 Business forecasting and time series: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N16.figures';
import { wordTemplates } from './N16.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
