import type { Template } from '../api';
import { figureTemplates } from './C44.figures';
import { wordTemplates } from './C44.words';

/** C44 Forecasts, budgets and the budget process. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
