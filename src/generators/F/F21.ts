/** F21 Choosing projects: conflicts, rationing, lives and hurdle rates: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F21.figures';
import { wordTemplates } from './F21.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
