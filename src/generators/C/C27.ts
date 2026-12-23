/** C27 Budgets, budgetary control and flexible budgets: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C27.figures';
import { wordTemplates } from './C27.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
