/** A79 Bank assets: income recognition, provisions and capital: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A79.figures';
import { tfTemplates, wordTemplates } from './A79.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
