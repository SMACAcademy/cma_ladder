/** V17 Fundamental analysis. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { forecastTemplates } from './V17.forecast';
import { valueTemplates } from './V17.value';
import { wordTemplates } from './V17.words';

export const templates: Template[] = [...wordTemplates, ...forecastTemplates, ...valueTemplates];
