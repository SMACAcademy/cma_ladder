/** K15 Transfer pricing: capacity, conflicts and goals of the group: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './K15.figures';
import { wordTemplates } from './K15.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
