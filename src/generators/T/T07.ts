/** T07 Economic batch quantity: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T07.figures';
import { wordTemplates } from './T07.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
