/** C37 Replace, expand, shut down: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C37.figures';
import { wordTemplates } from './C37.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
