/** V24 Rules for mutual funds: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './V24.figures';
import { wordTemplates } from './V24.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
