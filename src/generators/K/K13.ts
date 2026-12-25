/** K13 Pricing strategies: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './K13.figures';
import { wordTemplates } from './K13.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
