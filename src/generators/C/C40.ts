import type { Template } from '../api';
import { figureTemplates } from './C40.figures';
import { wordTemplates } from './C40.words';

/** C40 Variable overhead variances. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
