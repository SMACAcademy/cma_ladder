import type { Template } from '../api';
import { figureTemplates } from './C41.figures';
import { wordTemplates } from './C41.words';

/** C41 Fixed overhead variances. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
