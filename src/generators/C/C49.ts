/** C49 Responsibility centres and reports: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './C49.figures';
import { wordTemplates } from './C49.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
