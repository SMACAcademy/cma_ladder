/** N10 Networks and the critical path: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N10.figures';
import { wordTemplates } from './N10.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
