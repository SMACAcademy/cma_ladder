/** T14 The transportation problem: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T14.figures';
import { wordTemplates } from './T14.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
