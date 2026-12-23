/** C25 Standard costing and material variances: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C25.figures';
import { wordTemplates } from './C25.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
