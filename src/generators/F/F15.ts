/** F15 Sources of finance, and money for a start-up: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F15.figures';
import { wordTemplates } from './F15.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
