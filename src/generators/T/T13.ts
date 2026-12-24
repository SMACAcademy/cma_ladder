/** T13 The simplex method and the dual: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T13.figures';
import { wordTemplates } from './T13.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
