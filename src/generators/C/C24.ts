/** C24 Marginal costing in decisions: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C24.figures';
import { wordTemplates } from './C24.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
