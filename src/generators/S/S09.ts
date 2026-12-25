/** S09 Portfolio analysis and the BCG matrix: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './S09.figures';
import { wordTemplates } from './S09.words';

export const templates: Template[] = [...figureTemplates, ...wordTemplates];
