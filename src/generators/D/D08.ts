/** D08 Analytics and model building: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { forecastTemplates } from './D08.forecast';
import { kindTemplates } from './D08.kinds';

export const templates: Template[] = [...kindTemplates, ...forecastTemplates];
