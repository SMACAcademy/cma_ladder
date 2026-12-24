/** N11 PERT and the chance of finishing in time: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N11.figures';
import { wordTemplates } from './N11.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
