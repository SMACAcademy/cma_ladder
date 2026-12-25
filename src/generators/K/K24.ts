import type { Template } from '../api';
import { figureTemplates } from './K24.figures';
import { wordTemplates } from './K24.words';

/** K24 Throughput accounting. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
