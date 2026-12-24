/** C34 Pricing decisions and special orders: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C34.figures';
import { wordTemplates } from './C34.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
