import type { Template } from '../api';
import { figureTemplates } from './C42.figures';
import { wordTemplates } from './C42.words';

/** C42 Sales variances: value and margin. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
