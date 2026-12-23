/** C22 Marginal and absorption costing: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C22.figures';
import { wordTemplates } from './C22.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
