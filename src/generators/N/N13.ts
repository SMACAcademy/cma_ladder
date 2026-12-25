import type { Template } from '../api';
import { figureTemplates } from './N13.figures';
import { wordTemplates } from './N13.words';

/** N13 The learning curve. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
