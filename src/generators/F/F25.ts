/** F25 Managing inventory: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F25.figures';
import { wordTemplates } from './F25.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
