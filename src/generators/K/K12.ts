/** K12 Pricing decisions: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './K12.figures';
import { wordTemplates } from './K12.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
