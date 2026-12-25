/** T28 Replacement of machines: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T28.figures';
import { wordTemplates } from './T28.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
