import type { Template } from '../api';
import { figureTemplates } from './K22.figures';
import { wordTemplates } from './K22.words';

/** K22 Activity based budgeting, customers and responsibility. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
