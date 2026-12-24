/** C32 Break-even with several products, stepped costs and charts: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C32.figures';
import { wordTemplates } from './C32.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
