/** T21 Productivity and its measurement: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T21.figures';
import { wordTemplates } from './T21.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
