import type { Template } from '../api';
import { figureTemplates } from './K28.figures';
import { wordTemplates } from './K28.words';

/** K28 Planning and operating variances. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
