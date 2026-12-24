import type { Template } from '../api';
import { figureTemplates } from './K21.figures';
import { wordTemplates } from './K21.words';

/** K21 Activity based costing and management. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
