import type { Template } from '../api';
import { figureTemplates } from './C43.figures';
import { wordTemplates } from './C43.words';

/** C43 Reconciling profit, working back and reading variances. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
