import type { Template } from '../api';
import { figureTemplates } from './K26.figures';
import { wordTemplates } from './K26.words';

/** K26 Benchmarking. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
