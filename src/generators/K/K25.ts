import type { Template } from '../api';
import { figureTemplates } from './K25.figures';
import { wordTemplates } from './K25.words';

/** K25 Backflush accounting. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
