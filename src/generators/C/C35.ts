/** C35 Make or buy, and subcontracting: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C35.figures';
import { wordTemplates } from './C35.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
