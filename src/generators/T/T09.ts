/** T09 Process design, selection and planning: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T09.figures';
import { wordTemplates } from './T09.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
