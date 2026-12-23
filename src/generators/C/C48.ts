/** C48 The learning curve: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C48.figures';
import { wordTemplates } from './C48.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
