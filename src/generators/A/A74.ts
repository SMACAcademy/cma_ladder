/** A74 Balance Sheet under Schedule III: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A74.figures';
import { wordTemplates } from './A74.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
