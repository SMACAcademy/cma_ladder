/** C51 Decisions under risk: expected values: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C51.figures';
import { wordTemplates } from './C51.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
