import type { Template } from '../api';
import { figureTemplates } from './C45.figures';
import { wordTemplates } from './C45.words';

/** C45 Flexible, functional and master budgets. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
