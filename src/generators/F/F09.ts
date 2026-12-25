/** F09 Comparative and common-size statements, and trends: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './F09.figures';
import { wordTemplates } from './F09.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
