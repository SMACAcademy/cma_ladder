/** C50 Decisions under certainty and uncertainty: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C50.figures';
import { wordTemplates } from './C50.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
